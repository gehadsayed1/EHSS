# SSR Risk Module Architecture

**Version:** 1.0  
**Last Updated:** April 2026  
**Status:** Production — reflects actual implemented system

---

## Table of Contents

1. [SSR Architecture Overview](#1-ssr-architecture-overview)
2. [Data Fetching Model](#2-data-fetching-model)
3. [CSR + Hydration Model](#3-csr--hydration-model)
4. [Pagination System](#4-pagination-system)
5. [Locale Switching Behavior](#5-locale-switching-behavior)
6. [Module-by-Module SSR Coverage](#6-module-by-module-ssr-coverage)
7. [DTO Architecture in SSR](#7-dto-architecture-in-ssr)
8. [Cache + Revalidation System](#8-cache--revalidation-system)
9. [Full Request Lifecycle](#9-full-request-lifecycle)
10. [Eliminated Anti-Patterns](#10-eliminated-anti-patterns)
11. [SSR Stability Guarantees](#11-ssr-stability-guarantees)
12. [System Summary](#12-system-summary)

---

## 1. SSR Architecture Overview

### Framework

The Risk Management module runs on **Next.js App Router** with server-first rendering. Every listing page is a React Server Component (RSC) that executes on the server before any HTML is sent to the browser.

### SSR Pages (Server Components)

All six listing entry points are async Server Components:

| Route                                            | File                                                                   |
| ------------------------------------------------ | ---------------------------------------------------------------------- |
| `/[lang]/risk-management/risk-listing`           | `app/[lang]/(modules)/risk-management/risk-listing/page.tsx`           |
| `/[lang]/risk-management/controls-management`    | `app/[lang]/(modules)/risk-management/controls-management/page.tsx`    |
| `/[lang]/risk-management/hazard-identification`  | `app/[lang]/(modules)/risk-management/hazard-identification/page.tsx`  |
| `/[lang]/risk-management/risk-review-monitoring` | `app/[lang]/(modules)/risk-management/risk-review-monitoring/page.tsx` |
| `/[lang]/risk-management/job-risk-analysis`      | `app/[lang]/(modules)/risk-management/job-risk-analysis/page.tsx`      |
| `/[lang]/risk-management/statistics`             | `app/[lang]/(modules)/risk-management/statistics/page.tsx`             |

### Client Components

The table components (`RiskListTable`, `ControlsListTable`, etc.) are all `'use client'` components. They receive `initialData` as a prop from the Server Component and take over rendering after hydration.

### SSR Boundary

```
Server Component (page.tsx)
  │
  ├── reads searchParams (URL state)
  ├── calls server query (fetchRisks, fetchControls, etc.)
  ├── receives initialData
  └── renders <ClientTable initialData={initialData} />
                │
                └── 'use client' boundary
                      ├── seeds state from initialData
                      ├── skips first fetch (hasHydratedRef)
                      └── handles all subsequent interactions
```

The SSR boundary is the `initialData` prop. Everything above it runs on the server. Everything below it runs in the browser.

### Detail Pages

Risk detail pages (`/apps/risk/[id]/*`) are not covered by this document. They use a different layout pattern (`RiskDetailLayout`) with client-side data fetching via `getRiskById`. SSR is not applied to detail views.

---

## 2. Data Fetching Model

### serverFetch

All SSR data fetching goes through `src/server/fetchWithAuth.ts`:

```ts
export async function serverFetch<T>(path: string, options: FetchOptions = {}): Promise<T>
```

Key behaviors:

- Reads `getServerSession()` to inject `Authorization: Bearer <token>` header
- Uses the native `fetch()` API (not axios) — required for Next.js cache integration
- Default cache behavior: `next: { revalidate: 0 }` (always fresh, no stale window)
- Overridden per-query with `next: { tags: [...] }` for on-demand invalidation
- Throws on non-2xx responses with a structured error message
- Returns `undefined` for 204 No Content responses

### Query Files

Each domain has a dedicated server-only query file in `src/server/queries/`:

| File                   | Function                       | Endpoint                                                     |
| ---------------------- | ------------------------------ | ------------------------------------------------------------ |
| `riskQueries.ts`       | `fetchRisks(params)`           | `GET /Risk/paged`                                            |
| `riskQueries.ts`       | `fetchRiskById(id)`            | `GET /Risk/{id}`                                             |
| `controlQueries.ts`    | `fetchControls(params)`        | Fan-out: `GET /Risk/paged` + `GET /Risk/risks/{id}/controls` |
| `reviewQueries.ts`     | `fetchAllReviewsPaged(params)` | `GET /Risk/reviews/paged`                                    |
| `jsaQueries.ts`        | `fetchJSAPaged(params)`        | `GET /Risk/jsas/paged`                                       |
| `hazardQueries.ts`     | `fetchHazardsPaged(params)`    | `GET /Risk/hazards`                                          |
| `statisticsQueries.ts` | `fetchStatistics()`            | `GET /Risk/statistics`                                       |

These files are server-only. They must not be imported in `'use client'` files.

### Cache Tag Wiring

Every SSR fetch includes a `next.tags` array that registers the response in Next.js's fetch cache under a named tag:

```ts
// Example from riskQueries.ts
return serverFetch<RiskListResponse>(`/Risk/paged${query}`, {
  next: { tags: [CACHE_TAGS.risks] }
})
```

This is what makes `revalidateTag()` work. Without `next.tags`, calling `revalidateTag('risks')` in a Server Action would have no effect on the cached SSR response.

### SSR Fetch Flow

```
Browser request: GET /ar/risk-management/risk-listing?page=2&pageSize=25&status=0
        │
        ▼
Next.js App Router
        │
        ▼
RiskRegisterPage (Server Component, async)
        │
        ├── await searchParams  →  { page: '2', pageSize: '25', status: '0' }
        ├── parsePage(params)   →  2  (1-based)
        ├── parsePageSize(params) → 25
        │
        ▼
fetchRisks({ Page: 2, PageSize: 25, status: 'inprogress' })
        │
        ▼
serverFetch('/Risk/paged?Page=2&PageSize=25&status=inprogress', {
  next: { tags: ['risks'] }
})
        │
        ├── getServerSession() → inject Authorization header
        ├── fetch(API_BASE + path)
        ├── response cached under tag 'risks'
        └── returns RiskListResponse { items: RiskListItemDTO[], totalCount, ... }
        │
        ▼
<RiskList initialData={RiskListResponse} />
        │
        ▼
HTML rendered server-side with data — no loading spinner on first paint
```

---

## 3. CSR + Hydration Model

### initialData Prop

Every SSR page passes the fetched data as `initialData` to the client table component:

```tsx
// page.tsx (Server Component)
return <RiskList initialData={initialData} />

// RiskListTable.tsx ('use client')
const RiskListTable = ({ initialData }: { initialData?: RiskListResponse }) => {
  const [data, setData] = useState<RiskListItemDTO[]>(initialData?.items ?? [])
  const [totalRows, setTotalRows] = useState(initialData?.totalCount ?? 0)
  ...
}
```

If the SSR fetch fails (network error, auth failure), `initialData` is `undefined`. The table falls back to its own client-side fetch on mount.

### hasHydratedRef Pattern

The hydration guard prevents a duplicate fetch immediately after SSR:

```ts
const hasHydratedRef = useRef(!!initialData)

useEffect(() => {
  if (hasHydratedRef.current) {
    // Server data was provided — skip this first run
    hasHydratedRef.current = false
    return
  }
  fetchData() // Only runs on subsequent dependency changes
}, [page, pageSize, filters, search])
```

`useRef` is used instead of `useState` so clearing the flag does not trigger a re-render. The guard fires exactly once: on the first effect execution after mount. After that, every change to `page`, `pageSize`, or any filter triggers a real client-side fetch.

### Why Hydration Guards Exist

Without the guard, the following sequence would occur:

1. Server renders HTML with page 2, 25 rows
2. React hydrates — `useEffect` fires
3. Table immediately fetches page 2 again (duplicate request)
4. User sees a loading flash even though data was already present

The guard eliminates step 3 entirely when `initialData` is provided.

### Client Fetch After Hydration

After the guard clears, all data fetching is client-side via the service layer (axios-based):

```ts
// Client-side fetch in RiskListTable
const response = await getRisks({
  Page: toUrlPage(page), // 0-based UI → 1-based API
  PageSize: pageSize,
  SearchTerm: globalFilter || undefined,
  ...filters
})
```

The client service functions (`getRisks`, `getControls`, etc.) use `axiosInstance` and are completely separate from the SSR query layer.

---

## 4. Pagination System

### The Three-Layer Contract

Pagination state exists in three layers simultaneously, each with a different format:

| Layer                   | Format  | Example                     |
| ----------------------- | ------- | --------------------------- |
| URL query param         | 1-based | `?page=2` means page 2      |
| MUI `TablePagination`   | 0-based | `page={1}` renders "Page 2" |
| Backend API / SSR query | 1-based | `Page: 2` fetches page 2    |

### Utility File: `src/lib/pagination.ts`

All conversions are centralized. No inline math is permitted anywhere in the codebase.

```ts
// 1-based URL → 0-based MUI
toUiPage(2) // → 1
toUiPage(1) // → 0

// 0-based MUI → 1-based URL/API
toUrlPage(1) // → 2
toUrlPage(0) // → 1

// Safe parse from URL searchParams (returns 1-based, fallback = 1)
parsePage({ page: '3' }) // → 3
parsePage({ page: undefined }) // → 1

// Safe parse pageSize (fallback = 10)
parsePageSize({ pageSize: '25' }) // → 25
parsePageSize({ pageSize: undefined }) // → 10

// Constants
DEFAULT_PAGE // 1
DEFAULT_PAGE_SIZE // 10
```

### SSR Page Initialization

Every SSR page reads pagination from URL using the utilities:

```ts
// controls-management/page.tsx
const initialData = await fetchControls({
  Page: parsePage(params), // URL '?page=3' → API Page: 3
  PageSize: parsePageSize(params) // URL '?pageSize=25' → API PageSize: 25
})
```

No hardcoded `Page: 1` or `PageSize: 10` exists in any SSR page.

### Client Table Initialization

Tables initialize their internal state from `useSearchParams()` using lazy `useState` initializers:

```ts
const searchParams = useSearchParams()

const [page, setPage] = useState(
  () => toUiPage(parsePage(Object.fromEntries(searchParams)))
  // URL '?page=3' → parsePage → 3 → toUiPage → 2 (0-based for MUI)
)

const [pageSize, setPageSize] = useState(
  () => parsePageSize(Object.fromEntries(searchParams))
  // URL '?pageSize=25' → 25
)
```

This runs once on mount. The table never initializes with hardcoded `0` or `10`.

### URL Sync Effect

After every state change, the table writes back to the URL:

```ts
useEffect(() => {
  if (hasHydratedRef.current) return // skip during hydration
  const params = new URLSearchParams()
  if (globalFilter) params.set('SearchTerm', globalFilter)
  if (filters.status) params.set('status', filters.status)
  if (page > 0) params.set('page', String(toUrlPage(page))) // 0-based → 1-based
  if (pageSize !== DEFAULT_PAGE_SIZE) params.set('pageSize', String(pageSize))
  router.replace(`?${params.toString()}`, { scroll: false })
}, [globalFilter, filters, page, pageSize])
```

Page 1 (UI index 0) is never written to the URL — this keeps first-page URLs clean (`?status=open` not `?status=open&page=1`).

### Full Pagination Lifecycle

```
1. User is on page 3, pageSize 25
   URL: ?page=3&pageSize=25

2. User switches language (ar → en)
   LanguageDropdown reads window.location.search = '?page=3&pageSize=25'
   Navigates to: /en/risk-listing?page=3&pageSize=25

3. SSR page executes
   parsePage({ page: '3' })      → 3
   parsePageSize({ pageSize: '25' }) → 25
   fetchRisks({ Page: 3, PageSize: 25 }) → initialData (page 3 data)

4. HTML rendered with page 3 data

5. React hydrates
   useState(() => toUiPage(3)) → page = 2 (0-based)
   useState(() => 25)          → pageSize = 25
   MUI TablePagination shows "Page 3 of N"

6. hasHydratedRef = true → first useEffect skipped (no duplicate fetch)

7. User clicks "Next Page"
   setPage(3)  (0-based index for page 4)
   useEffect fires → fetchData() → getRisks({ Page: toUrlPage(3) = 4, PageSize: 25 })
   URL sync → router.replace('?page=4&pageSize=25')

8. User refreshes
   → Back to step 3 with page=4
```

---

## 5. Locale Switching Behavior

### LanguageDropdown Implementation

`src/components/layout/shared/LanguageDropdown.tsx` handles locale switching. It uses `usePathname()` to get the current path and `window.location.search` to get the current query string:

```ts
const getLocalePath = (pathName: string, locale: string): string => {
  // Swap locale segment: /ar/risk-listing → /en/risk-listing
  const segments = pathName.split('/')
  segments[1] = locale
  const newPathname = segments.join('/')

  // Preserve full query string from the browser
  const search = typeof window !== 'undefined' ? window.location.search : ''

  return search ? `${newPathname}${search}` : newPathname
}
```

`usePathname()` from Next.js returns only the pathname — never the query string. Reading `window.location.search` directly is the only way to capture the full current URL state.

### Why window.location.search Is Required

Next.js App Router does not expose the current query string to client components via a hook that can be read synchronously at render time for this purpose. `useSearchParams()` works for reading params in effects, but `window.location.search` is the correct approach for constructing a new URL at click time.

### Full Locale Switch Flow

```
User is on: /ar/risk-management/risk-listing?page=2&pageSize=25&SearchTerm=fire

User clicks "English" in LanguageDropdown
        │
        ▼
getLocalePath('/ar/risk-management/risk-listing', 'en')
  pathName.split('/') → ['', 'ar', 'risk-management', 'risk-listing']
  segments[1] = 'en'  → ['', 'en', 'risk-management', 'risk-listing']
  newPathname = '/en/risk-management/risk-listing'
  search = window.location.search = '?page=2&pageSize=25&SearchTerm=fire'
  result = '/en/risk-management/risk-listing?page=2&pageSize=25&SearchTerm=fire'
        │
        ▼
Next.js navigates to new URL (full page transition)
        │
        ▼
RiskRegisterPage (Server Component) executes with new locale
  params = { page: '2', pageSize: '25', SearchTerm: 'fire' }
  fetchRisks({ Page: 2, PageSize: 25, SearchTerm: 'fire' })
        │
        ▼
HTML rendered in English with same page 2, same filters
        │
        ▼
React hydrates — table initializes at page 2, pageSize 25, search 'fire'
No state reset. No filter loss.
```

### What Is Preserved

| State                       | Preserved                                  |
| --------------------------- | ------------------------------------------ |
| `page`                      | Yes                                        |
| `pageSize`                  | Yes                                        |
| `SearchTerm`                | Yes                                        |
| `status` filter             | Yes                                        |
| `departmentId` filter       | Yes                                        |
| `controlType` filter        | Yes                                        |
| `verificationStatus` filter | Yes                                        |
| `source` filter (hazards)   | Yes                                        |
| Any other URL param         | Yes — full query string is passed verbatim |

---

## 6. Module-by-Module SSR Coverage

### Risk Module

**SSR page:** `risk-listing/page.tsx`

**Filters supported in SSR:**

- `SearchTerm` — full-text search
- `status` — numeric enum mapped to string (`0` → `'open'`, `1` → `'inprogress'`, `2` → `'monitored'`, `3` → `'closed'`)
- `departmentId` — UUID string
- `page` / `pageSize` — via `parsePage` / `parsePageSize`

**DTO used:** `RiskListItemDTO` — lean shape with 23 fields. No SDS chemical data, no nested arrays.

**Cache tag:** `CACHE_TAGS.risks` (`'risks'`)

**Fallback:** If `fetchRisks` throws, `initialData` is `undefined`. `RiskListTable` runs its own client-side `getRisks()` on mount.

**Detail pages:** Not SSR. `RiskDetailLayout` fetches `getRiskById()` client-side on mount.

---

### Controls Module

**SSR page:** `controls-management/page.tsx`

**Architecture note:** There is no `GET /Risk/controls/paged` backend endpoint. The SSR query uses a fan-out strategy:

1. Fetch up to 100 risks via `GET /Risk/paged?Page=1&PageSize=100` (tagged `CACHE_TAGS.controls`)
2. For each risk, fetch `GET /Risk/risks/{id}/controls` in parallel batches of 10 (each tagged `CACHE_TAGS.controls` + `CACHE_TAGS.controlsByRisk(riskId)`)
3. Aggregate all controls into a flat list
4. Apply filters (SearchTerm, controlType, verificationStatus) in-memory
5. Paginate the filtered result

**Filters supported in SSR:**

- `SearchTerm` — applied in-memory after fan-out
- `controlType` — numeric, applied in-memory
- `verificationStatus` — numeric, applied in-memory
- `responsibleUserId` — UUID, applied in-memory
- `page` / `pageSize`

**Cache tags:** `CACHE_TAGS.controls` (list), `CACHE_TAGS.controlsByRisk(riskId)` (scoped per risk)

**Performance note:** With 100 risks, the SSR page fires up to 101 HTTP requests before responding. This is a known backend API gap. The fan-out is batched (10 concurrent) to avoid overwhelming the backend.

---

### Hazards Module

**SSR page:** `hazard-identification/page.tsx`

**API behavior:** `GET /Risk/hazards` returns a flat array (no paged envelope). Pagination and search are applied server-side in `fetchHazardsPaged` after fetching the full list.

**Filters supported in SSR:**

- `status` — integer, passed as API query param
- `source` — string (`'Incident'`, `'Observation'`, `'Inspection'`), passed as API query param
- `search` (note: URL key is `search`, not `SearchTerm`) — applied in-memory after fetch
- `page` / `pageSize` — applied in-memory after fetch

**Cache tag:** `CACHE_TAGS.hazards` (`'hazards'`)

**Known backend DTO gap:** The hazard list response does not include `riskTitle` or `riskNumber`. `HazardListTable` performs a secondary client-side call via `getRiskLookupMap()` (shared cache) to enrich rows with linked risk names. This enrichment does not happen during SSR — the SSR response contains hazard rows without risk names.

**Risk lookup cache:** `src/services/riskLookupCache.ts` provides a module-level singleton with 2-minute TTL and promise deduplication. All components that need risk names for dropdowns or enrichment share this cache.

---

### Reviews Module

**SSR page:** `risk-review-monitoring/page.tsx`

**Filters supported in SSR:**

- `SearchTerm`
- `page` / `pageSize`

**Cache tag:** `CACHE_TAGS.reviews` (`'reviews'`)

**Note:** The review monitoring view shows cross-risk reviews. Each review response includes parent risk status fields (`riskStatus`, `riskStatusName`, `riskStatusColor`) to avoid N+1 calls for risk status display.

---

### JSA Module

**SSR page:** `job-risk-analysis/page.tsx`

**Filters supported in SSR:**

- `SearchTerm`
- `status` — string (`'0'`, `'1'`, `'2'`) passed directly to API
- `page` / `pageSize`

**Cache tag:** `CACHE_TAGS.jsas` (`'jsas'`)

**Form behavior:** JSA creation and editing use `JSAForm`, which is a complex client-side wizard. The form is not SSR. It fetches hazards list and lookup data client-side on mount.

---

### Statistics Module

**SSR page:** `statistics/page.tsx`

**No searchParams:** Statistics are aggregate counts — not filtered by URL state. The page has no `searchParams` parameter.

**Cache strategy:** Unlike other modules, statistics use a **time-based revalidation** in addition to tag-based invalidation:

```ts
return serverFetch<RiskStatisticsResponse>('/Risk/statistics', {
  next: { revalidate: 120, tags: [CACHE_TAGS.statistics] }
})
```

- `revalidate: 120` — background refresh every 2 minutes
- `tags: [CACHE_TAGS.statistics]` — immediate invalidation on any mutation that changes aggregate counts

**Invalidated by:** `createRiskAction`, `deleteRiskAction`, `createControlAction`, `deleteControlAction`, `createJSAAction`, `deleteJSAAction`, `createHazardAction`, `deleteHazardAction`, `closeRiskAction`, `reopenRiskAction`

**Fallback:** If `fetchStatistics` throws, `RiskStatisticsView` falls back to `getRiskStatistics()` (client-side axios call) on mount.

---

## 7. DTO Architecture in SSR

### The Split

`RiskDataType` was split into two distinct shapes during Phase 11:

**`RiskListItemDTO`** — used in list contexts:

```ts
interface RiskListItemDTO {
  id: string
  riskNumber: string
  title: string
  titleAr: string
  departmentId: string
  departmentName: string
  status: number
  statusName: string
  statusColor: string
  riskOwnerId: string
  riskOwnerName: string
  responsibleDepartmentId: string | null
  responsibleDepartmentName: string | null
  hazardIcon: string
  hazardIconUrl: string | null
  locationId: string | null
  locationName: string | null
  activityId: number | null
  activityName: string | null
  createdById: string
  createdByName: string
  createdAt: string
  updatedAt: string | null
}
```

**`RiskDataType`** — used in detail/form contexts. Contains all `RiskListItemDTO` fields plus:

- 17 SDS chemical fields (`chemicalProductIdentifier`, `chemicalComposition`, etc.)
- `assessments: any[]`
- `controlMeasures: any[]`
- `reviews: any[]`
- Full implementation and signature fields

### Why the Split Matters for SSR

The SSR listing page (`fetchRisks`) returns `RiskListItemDTO[]`. This means:

1. The SSR HTML payload does not include chemical SDS data or nested arrays
2. `RiskListTable` state is typed as `RiskListItemDTO[]` — no accidental access to detail fields
3. The `assessments: undefined` mutation hack (previously needed to strip nested arrays before status updates) is eliminated
4. Status updates send only `{ status: newStatus }` — not the full risk object

### On-Demand Detail Fetch

When a user clicks "Edit" on a risk row, `handleEditClick` fetches the full detail:

```ts
const handleEditClick = async (risk: RiskListItemDTO) => {
  const full = await getRiskById(risk.id) // returns RiskDataType
  setSelectedRisk(full)
  setAddRiskOpen(true)
}
```

The edit form (`AddRiskModal`) receives `RiskDataType`. The list table never holds the full detail payload.

### DTO Usage by Context

| Context                                 | DTO                  | Source                                                    |
| --------------------------------------- | -------------------- | --------------------------------------------------------- |
| Risk listing table rows                 | `RiskListItemDTO`    | SSR `fetchRisks` or client `getRisks`                     |
| Risk edit form                          | `RiskDataType`       | Client `getRiskById` on demand                            |
| Risk detail page                        | `RiskDataType`       | Client `getRiskById` on mount                             |
| Risk dropdowns (controls, hazards, JSA) | `RiskListItemDTO`    | `riskLookupCache.ts`                                      |
| Controls list                           | `ControlItem`        | SSR fan-out or client `getControls`                       |
| Hazard list                             | `HazardListItem`     | SSR `fetchHazardsPaged` or client `getHazardsPaged`       |
| JSA list                                | `JSAResponse`        | SSR `fetchJSAPaged` or client `getJSAPaged`               |
| Review list                             | `RiskReviewResponse` | SSR `fetchAllReviewsPaged` or client `getAllReviewsPaged` |

---

## 8. Cache + Revalidation System

### Cache Tag Registry

All cache tags are defined in `src/server/cacheTags.ts`. No magic strings are used anywhere else:

```ts
export const CACHE_TAGS = {
  risks: 'risks',
  riskById: (id: string) => `risk-${id}`,
  controls: 'controls',
  controlById: (id: string) => `control-${id}`,
  controlsByRisk: (riskId: string) => `controls-risk-${riskId}`,
  assessments: 'assessments',
  assessmentsByRisk: (riskId: string) => `assessments-${riskId}`,
  reviews: 'reviews',
  reviewsByRisk: (riskId: string) => `reviews-${riskId}`,
  jsas: 'jsas',
  jsaById: (id: string) => `jsa-${id}`,
  hazards: 'hazards',
  hazardById: (id: string) => `hazard-${id}`,
  statistics: 'statistics'
}
```

### Tag Granularity

| Tag type   | Example                  | Invalidated when                        |
| ---------- | ------------------------ | --------------------------------------- |
| List tag   | `'risks'`                | Any risk is created or deleted          |
| Detail tag | `'risk-abc123'`          | That specific risk is updated           |
| Scoped tag | `'controls-risk-abc123'` | Controls for that risk change           |
| Domain tag | `'statistics'`           | Any mutation affecting aggregate counts |

### How Invalidation Works

1. User performs a mutation (e.g., creates a risk)
2. Client calls `createRiskAction()` (Server Action)
3. Server Action calls `revalidateTag(CACHE_TAGS.risks)` — single argument
4. Next.js marks all cached responses tagged with `'risks'` as stale
5. Next SSR request for the risk listing page fetches fresh data from the backend
6. New HTML is rendered with the updated list

```ts
// Example: createRiskAction in riskActions.ts
export async function createRiskAction(payload): Promise<ActionResult<RiskDataType>> {
  const data = await serverFetch<RiskDataType>('/Risk', { method: 'POST', body: JSON.stringify(payload) })
  revalidateTag(CACHE_TAGS.risks) // busts risk listing SSR cache
  revalidateTag(CACHE_TAGS.statistics) // busts statistics SSR cache
  return { success: true, data }
}
```

### Previously Broken — Now Fixed

Before Phase 10, all SSR queries were missing `next.tags`. The `revalidateTag` calls in Server Actions were silently no-ops — the SSR pages served stale cached responses indefinitely. This was fixed by adding `next: { tags: [...] }` to every `serverFetch` call in every query file.

### revalidateTag Signature

`revalidateTag` takes exactly one argument — the tag string. The two-argument form (`revalidateTag(tag, 'no-store')`) is invalid in this Next.js version and causes a runtime crash. All Server Actions use the single-argument form.

### Invalidation Coverage Matrix

| Mutation                  | Tags Invalidated                                                            |
| ------------------------- | --------------------------------------------------------------------------- |
| `createRiskAction`        | `risks`, `statistics`                                                       |
| `deleteRiskAction`        | `risks`, `statistics`                                                       |
| `updateRiskAction`        | `riskById(id)`, `risks`                                                     |
| `updateRiskStatusAction`  | `riskById(id)`, `risks`                                                     |
| `closeRiskAction`         | `riskById(id)`, `risks`, `reviews`, `statistics`                            |
| `reopenRiskAction`        | `riskById(id)`, `risks`, `statistics`                                       |
| `createControlAction`     | `controls`, `statistics`, `controlsByRisk(riskId)?`                         |
| `createRiskControlAction` | `controls`, `statistics`, `controlsByRisk(riskId)`                          |
| `updateControlAction`     | `controlById(id)`, `controls`, `controlsByRisk(riskId)?`                    |
| `deleteControlAction`     | `controlById(id)`, `controls`, `statistics`, `controlsByRisk(riskId)?`      |
| `verifyControlAction`     | `controlById(id)`, `controls`                                               |
| `linkControlAction`       | `controlById(id)`, `controls`, `riskById(riskId)`, `controlsByRisk(riskId)` |
| `createAssessmentAction`  | `assessments`, `assessmentsByRisk(riskId)`, `riskById(riskId)`              |
| `updateAssessmentAction`  | `assessments`, `assessmentsByRisk(riskId)`                                  |
| `deleteAssessmentAction`  | `assessments`, `assessmentsByRisk(riskId)`, `riskById(riskId)`              |
| `createReviewAction`      | `reviews`, `reviewsByRisk(riskId)`                                          |
| `deleteReviewAction`      | `reviews`, `reviewsByRisk(riskId)?`                                         |
| `createJSAAction`         | `jsas`, `statistics`                                                        |
| `updateJSAAction`         | `jsaById(id)`, `jsas`                                                       |
| `deleteJSAAction`         | `jsaById(id)`, `jsas`, `statistics`                                         |
| `approveJSAAction`        | `jsaById(id)`, `jsas`                                                       |
| `expireJSAAction`         | `jsaById(id)`, `jsas`, `statistics`                                         |
| `createHazardAction`      | `hazards`, `statistics`                                                     |
| `updateHazardAction`      | `hazardById(id)`, `hazards`                                                 |
| `deleteHazardAction`      | `hazardById(id)`, `hazards`, `statistics`                                   |
| `linkHazardToRiskAction`  | `hazardById(id)`, `hazards`, `riskById(riskId)`                             |

`?` = conditional — only invalidated when `riskId` is available in the action payload.

---

## 9. Full Request Lifecycle

### Example: Risk Listing SSR Load

```
Step 1: Browser sends GET /ar/risk-management/risk-listing?page=2&pageSize=25&status=0&SearchTerm=fire

Step 2: Next.js App Router matches route
        → app/[lang]/(modules)/risk-management/risk-listing/page.tsx
        → lang = 'ar'

Step 3: RiskRegisterPage (async Server Component) executes
        const params = await searchParams
        // params = { page: '2', pageSize: '25', status: '0', SearchTerm: 'fire' }

Step 4: Pagination parsed
        parsePage(params)     → 2
        parsePageSize(params) → 25

Step 5: Status mapped
        STATUS_MAP['0'] → 'open'

Step 6: fetchRisks({ Page: 2, PageSize: 25, status: 'open', SearchTerm: 'fire' })

Step 7: serverFetch('/Risk/paged?Page=2&PageSize=25&status=open&SearchTerm=fire', {
          next: { tags: ['risks'] }
        })
        → getServerSession() → inject Authorization header
        → fetch(API_BASE + path)
        → response stored in Next.js fetch cache under tag 'risks'
        → returns { items: RiskListItemDTO[], totalCount: 47, page: 2, pageSize: 25, ... }

Step 8: <RiskList initialData={response} /> rendered server-side
        → HTML includes 25 risk rows, pagination state, filter state
        → No loading spinner in initial HTML

Step 9: HTML sent to browser

Step 10: React hydrates
         RiskListTable receives initialData
         useState(() => toUiPage(parsePage(searchParams))) → page = 1 (0-based for MUI)
         useState(() => parsePageSize(searchParams))       → pageSize = 25
         useState(() => searchParams.get('SearchTerm'))    → 'fire'
         useState(() => ({ status: '0', departmentId: '' }))
         hasHydratedRef = useRef(true)  ← initialData was provided

Step 11: First useEffect fires
         hasHydratedRef.current === true → skip fetch, set to false
         No duplicate network request

Step 12: MUI TablePagination shows page 2 of ceil(47/25) = 2 pages
         Search field shows 'fire'
         Status filter shows 'Open'

Step 13: User clicks "Next Page"
         setPage(2)  ← 0-based index for page 3
         useEffect fires → fetchData()
         getRisks({ Page: toUrlPage(2) = 3, PageSize: 25, SearchTerm: 'fire', status: 'open' })
         URL sync → router.replace('?page=3&pageSize=25&status=0&SearchTerm=fire')

Step 14: User creates a new risk
         createRiskAction(payload) called
         revalidateTag('risks') → marks SSR cache stale
         revalidateTag('statistics') → marks statistics cache stale

Step 15: User navigates back to risk listing
         SSR re-executes → fetchRisks fetches fresh data (cache was busted)
         New risk appears in the list
```

---

## 10. Eliminated Anti-Patterns

The following patterns existed in earlier versions of the system and have been fully removed:

### Axios Mutations in UI

**Before:** Components called `riskService.addRisk()`, `riskService.updateRisk()`, `riskService.deleteRisk()` directly via axios.

**After:** All mutations go through Server Actions in `src/server/actions/`. Service files contain read functions only. The comment `// Mutation functions removed` appears in every service file.

### Inline Pagination Math

**Before:** Every table had `Page: page + 1` in fetch calls and `page - 1` in URL reads. Off-by-one bugs were common.

**After:** All conversions use `toUiPage()`, `toUrlPage()`, `parsePage()`, `parsePageSize()` from `src/lib/pagination.ts`. No inline math exists anywhere in the risk module.

### Hardcoded SSR Defaults

**Before:** SSR pages had `Page: 1, PageSize: 10` hardcoded, ignoring URL state entirely.

**After:** All SSR pages use `parsePage(params)` and `parsePageSize(params)`.

### Missing next.tags

**Before:** SSR queries called `serverFetch` without `next.tags`. `revalidateTag` calls in Server Actions were silently no-ops — the SSR cache was never invalidated.

**After:** Every SSR query includes `next: { tags: [CACHE_TAGS.*] }`.

### Invalid revalidateTag Signature

**Before:** All Server Actions called `revalidateTag(tag, 'no-store')`. The second argument is not valid in this Next.js version and caused a runtime crash on every mutation.

**After:** All calls use the single-argument form: `revalidateTag(CACHE_TAGS.xxx)`.

### Non-URL Filter State

**Before:** Tables initialized filters with `useState('')` and `useState(0)`, ignoring URL params. Language switch reset all filters.

**After:** All filter state is initialized from `useSearchParams()` in lazy `useState` initializers.

### Duplicate Risk Lookup Fetches

**Before:** `HazardListTable`, `LinkedRiskCell`, `ControlModal`, `LinkControlToRiskDialog`, `JSAForm`, and `HazardStepRiskLink` each called `getRisks({ PageSize: 500 })` independently — up to 6 separate full-list fetches per page.

**After:** All consumers use `getRiskLookup()` or `getRiskLookupMap()` from `src/services/riskLookupCache.ts`. One shared in-flight request, 2-minute TTL, promise deduplication.

### Overloaded DTO in List Tables

**Before:** `RiskListTable` held `RiskDataType[]` in state, including 17 SDS chemical fields and nested arrays per row. Status updates spread the full object: `{ ...risk, status: newStatus, assessments: undefined, controlMeasures: undefined, reviews: undefined }`.

**After:** `RiskListTable` holds `RiskListItemDTO[]`. Status updates send only `{ status: newStatus }`.

---

## 11. SSR Stability Guarantees

The following behaviors are guaranteed by the current implementation:

1. **SSR is URL-deterministic.** The same URL always produces the same SSR output. `parsePage` and `parsePageSize` are pure functions with no side effects.

2. **Pagination survives page refresh.** URL carries `page` and `pageSize`. SSR reads them. Table initializes from them. No state is lost on refresh.

3. **Pagination survives locale switch.** `LanguageDropdown` passes `window.location.search` verbatim to the new locale URL. SSR re-reads the same params. Table initializes identically.

4. **Filters survive locale switch.** All filter params are in the URL. They are preserved by the same mechanism as pagination.

5. **No UI reset unless URL changes.** The table only resets state when `useSearchParams()` returns different values — which only happens when the URL changes.

6. **Cache invalidation is tag-driven and immediate.** `revalidateTag` is called synchronously within every Server Action after a successful mutation. The next SSR render of the affected page fetches fresh data.

7. **SSR failure is non-fatal.** Every SSR page wraps its query in a try/catch (or `.catch(() => undefined)`). If the server fetch fails, `initialData` is `undefined` and the client table falls back to its own fetch on mount.

8. **No duplicate fetch on hydration.** `hasHydratedRef` prevents the first `useEffect` from firing a redundant fetch when `initialData` is provided.

---

## 12. System Summary

### Architecture Maturity

The Risk Management SSR system is fully implemented and production-stable. All six listing modules use the same architectural pattern with consistent behavior.

### SSR Stability Status

| Concern                             | Status                                            |
| ----------------------------------- | ------------------------------------------------- |
| URL as source of truth              | Implemented across all 6 modules                  |
| Pagination consistency (URL/UI/SSR) | Unified via `src/lib/pagination.ts`               |
| Cache tag wiring                    | All SSR queries tagged                            |
| Cache invalidation                  | All Server Actions call `revalidateTag`           |
| Locale switch state preservation    | Implemented in `LanguageDropdown`                 |
| DTO separation                      | `RiskListItemDTO` / `RiskDataType` split complete |
| Hydration safety                    | `hasHydratedRef` pattern in all 5 tables          |
| Duplicate fetch elimination         | `riskLookupCache.ts` shared across 6 consumers    |

### Data Consistency Guarantees

- SSR output matches URL state exactly
- Client state matches SSR output on first render
- Mutations immediately invalidate relevant SSR caches
- Statistics refresh within 2 minutes of any mutation (or immediately on tag invalidation)
- Risk lookup data is shared and cached — no per-component duplication

### Key File Index

| File                                                          | Role                                                     |
| ------------------------------------------------------------- | -------------------------------------------------------- |
| `src/lib/pagination.ts`                                       | Pagination utilities — single source of truth            |
| `src/server/cacheTags.ts`                                     | Cache tag registry — no magic strings                    |
| `src/server/fetchWithAuth.ts`                                 | Authenticated server fetch wrapper                       |
| `src/server/queries/riskQueries.ts`                           | Risk SSR queries                                         |
| `src/server/queries/controlQueries.ts`                        | Controls SSR fan-out query                               |
| `src/server/queries/hazardQueries.ts`                         | Hazards SSR query                                        |
| `src/server/queries/reviewQueries.ts`                         | Reviews SSR query                                        |
| `src/server/queries/jsaQueries.ts`                            | JSA SSR query                                            |
| `src/server/queries/statisticsQueries.ts`                     | Statistics SSR query (2-min TTL)                         |
| `src/server/actions/riskActions.ts`                           | Risk mutations + cache invalidation                      |
| `src/server/actions/controlActions.ts`                        | Control mutations + cache invalidation                   |
| `src/server/actions/hazardActions.ts`                         | Hazard mutations + cache invalidation                    |
| `src/server/actions/reviewActions.ts`                         | Review mutations + cache invalidation                    |
| `src/server/actions/jsaActions.ts`                            | JSA mutations + cache invalidation                       |
| `src/server/actions/assessmentActions.ts`                     | Assessment mutations + cache invalidation                |
| `src/services/riskLookupCache.ts`                             | Shared risk dropdown cache                               |
| `src/services/riskService.ts`                                 | `RiskListItemDTO`, `RiskDataType`, client read functions |
| `src/components/layout/shared/LanguageDropdown.tsx`           | Locale switch with query string preservation             |
| `src/views/smss/module6/list/RiskListTable.tsx`               | Risk listing client table                                |
| `src/views/smss/module6/controls/ControlsListTable.tsx`       | Controls listing client table                            |
| `src/views/smss/module6/hazards/HazardListTable.tsx`          | Hazards listing client table                             |
| `src/views/smss/module6/reviews/RiskReviewMonitoringView.tsx` | Reviews monitoring client table                          |
| `src/views/smss/module6/jsa/JSAListTable.tsx`                 | JSA listing client table                                 |
| `src/views/smss/module6/statistics/RiskStatisticsView.tsx`    | Statistics dashboard client view                         |
