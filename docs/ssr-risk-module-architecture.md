# SSR Risk Module Architecture

> Last updated: April 2026

---

## Overview

The Risk Management module uses a **SSR + CSR hybrid** data fetching strategy. Server-Side Rendering (SSR) is the fast path — lookup data arrives with the page, no loading spinners. Client-Side Rendering (CSR) is the safety net — if the SSR fetch fails (auth timing, network error, stale cache), the component fetches fresh data on mount/open via `axiosInstance`.

This pattern is applied consistently across every modal, form, and table in the module.

---

## 1. Data Flow

```
SSR Page (page.tsx)
  └── fetchRisks() + fetchDepartments() + fetchUsers() + fetchSites() + fetchActivities()
        │  (parallel Promise.all — all tagged with CACHE_TAGS)
        ▼
  Client Component (e.g. RiskListTable, JSAListTable)
        │  receives ssrDepartments, ssrUsers, ssrSites, ssrActivities as props
        ▼
  Modal / Form (e.g. AddRiskModal, ControlModal, HazardModal)
        │  seeds local state from SSR props
        │  on open/mount: if SSR props are empty → fetch via axiosInstance
        ▼
  Dropdown / Autocomplete
        └── always has data (either from SSR or CSR fallback)
```

---

## 2. SSR Layer

### Entry Points (page.tsx files)

| Page                             | SSR Fetches                                  |
| -------------------------------- | -------------------------------------------- |
| `risk-listing/page.tsx`          | risks, departments, users, sites, activities |
| `controls-management/page.tsx`   | controls, users, departments                 |
| `hazard-identification/page.tsx` | hazards, sites                               |
| `job-risk-analysis/page.tsx`     | JSAs, departments, sites                     |

### Rules

- Every listing `page.tsx` **must** `await searchParams` and use `parsePage()` / `parsePageSize()` from `src/lib/pagination.ts`
- All SSR queries live in `src/server/queries/` and use `serverFetch` from `src/server/fetchWithAuth.ts`
- Every SSR fetch **must** include `next: { tags: [CACHE_TAGS.*] }` for on-demand revalidation
- `revalidate: 0` is used for user/department lookups (always fresh — critical for form dropdowns)
- `revalidate: 300` is used for sites and activities (change infrequently)
- All SSR queries use `catch(() => [])` / `catch(() => undefined)` so a failed lookup never breaks the page render

### Lookup Queries (`src/server/queries/lookupQueries.ts`)

```ts
fetchDepartments() // GET /Departments/paged?Page=1&PageSize=500  — revalidate: 0
fetchUsers() // GET /Users/paged?Page=1&PageSize=500        — revalidate: 0
fetchSites() // GET /Sites/paged?Page=1&PageSize=500        — revalidate: 300
fetchActivities() // GET /Lookup/activities                      — revalidate: 300
```

---

## 3. CSR Fallback Pattern

### Why It Exists

`serverFetch` calls `getServerSession()` which requires the request context. If the session is not yet available at SSR time, or if the API returns an unexpected shape, the catch block returns `[]` silently. Without a CSR fallback, dropdowns would be permanently empty for that page load.

### The Pattern

Every component that receives lookup props applies this pattern:

```tsx
// 1. Rename SSR props to ssrXxx
const MyModal = ({ users: ssrUsers = [], departments: ssrDepartments = [] }: Props) => {

  // 2. Seed local state from SSR props
  const [users, setUsers] = useState<User[]>(ssrUsers)
  const [departments, setDepartments] = useState<Department[]>(ssrDepartments)

  // 3. On open/mount: if SSR gave us nothing, fetch client-side
  useEffect(() => {
    if (!open) return
    if (ssrUsers.length > 0) setUsers(ssrUsers)
    if (ssrDepartments.length > 0) setDepartments(ssrDepartments)

    if (ssrUsers.length === 0) {
      import('@/services/usersService')
        .then(m => m.getUsers())
        .then(u => { if (u.length > 0) setUsers(u) })
        .catch(() => {})
    }
    if (ssrDepartments.length === 0) {
      import('@/libs/axios')
        .then(m => m.default.get('/Departments/paged?Page=1&PageSize=500'))
        .then(r => { const d = r.data?.items ?? r.data ?? []; if (d.length > 0) setDepartments(d) })
        .catch(() => {})
    }
  }, [open])
```

### Key Rules

- **SSR is the fast path** — if SSR props are populated, use them directly, skip the CSR fetch
- **CSR is the safety net** — only fires when SSR props are empty (`length === 0`)
- **Dynamic imports** (`import('@/services/...')`) are used to avoid importing server-only modules at the top level of client components
- **Never use `useState(ssrProp)` without a fallback** — `useState` captures the initial value at mount time; if the prop arrives late or is empty, the state is frozen as `[]` forever

---

## 4. Component Coverage

### Risk Listing Module

| Component          | Lookups                               | Fallback Trigger                    |
| ------------------ | ------------------------------------- | ----------------------------------- |
| `AddRiskModal`     | departments, users, sites, activities | on `open`                           |
| `RiskListTable`    | all four                              | passes through to `AddRiskModal`    |
| `RiskTableFilters` | departments                           | receives from parent (no own fetch) |

### Controls Module

| Component              | Lookups            | Fallback Trigger                             |
| ---------------------- | ------------------ | -------------------------------------------- |
| `ControlsListTable`    | users, departments | on mount                                     |
| `ControlModal`         | users, departments | on `open`                                    |
| `ControlDetailsDialog` | users, departments | passes through to `ControlModal`             |
| `ControlsSection`      | users, departments | always CSR (no SSR props — fetches on mount) |

### Hazard Module

| Component          | Lookups | Fallback Trigger          |
| ------------------ | ------- | ------------------------- |
| `HazardListTable`  | sites   | on mount                  |
| `HazardModal`      | sites   | on `open`                 |
| `HazardDetailView` | sites   | on mount (for edit modal) |

### JSA Module

| Component      | Lookups                     | Fallback Trigger              |
| -------------- | --------------------------- | ----------------------------- |
| `JSAListTable` | departments, sites          | on mount                      |
| `JSAForm`      | departments, sites, hazards | on mount (hazards always CSR) |

---

## 5. Pagination Standard

All pagination follows the URL-as-source-of-truth rule. Only utilities from `src/lib/pagination.ts` are used — never inline math.

| Layer          | Format             | Utility                   |
| -------------- | ------------------ | ------------------------- |
| URL            | 1-based (`page=1`) | `toUrlPage(uiPage)`       |
| UI (MUI table) | 0-based            | `toUiPage(urlPage)`       |
| SSR query      | 1-based            | `parsePage(searchParams)` |

```ts
// ✅ Correct
Page: parsePage(params),
PageSize: parsePageSize(params),

// ❌ Forbidden
Page: 1,        // hardcoded
page + 1,       // inline math
Math.max(...)   // inline math
```

Page 1 → URL is clean (no `page` param). Page 2+ → `?page=2`.

---

## 6. Cache Invalidation

All mutations go through Server Actions in `src/server/actions/`. After every write, `updateTag(CACHE_TAGS.xxx)` busts the relevant SSR cache.

```ts
// ✅ Correct — single argument
updateTag(CACHE_TAGS.risks)
updateTag(CACHE_TAGS.riskById(id))

// ❌ Forbidden — second argument is invalid
revalidateTag(tag, 'no-store')
```

Cache tags are defined in `src/server/cacheTags.ts`. No magic strings anywhere else.

---

## 7. DTO Rules

| Type              | Purpose                                           | Used In                         |
| ----------------- | ------------------------------------------------- | ------------------------------- |
| `RiskListItemDTO` | Lean list shape — no nested arrays, no SDS fields | Tables, filters, dropdowns      |
| `RiskDataType`    | Full detail shape                                 | Forms, edit views, detail pages |

**Never** embed `assessments[]`, `controlMeasures[]`, or `reviews[]` in list responses.  
**Never** send a list DTO to an edit form without fetching the full detail first.

---

## 8. Hydration Guard

Every listing table uses `hasHydratedRef` to skip the first client fetch when SSR `initialData` is provided:

```ts
const hasHydratedRef = useRef(!!initialData)

useEffect(() => {
  if (hasHydratedRef.current) {
    hasHydratedRef.current = false
    return // skip — SSR data already in state
  }
  fetchData()
}, [page, pageSize, filters, search])
```

This prevents a double-fetch on first load while still allowing all subsequent filter/page changes to trigger a real fetch.

---

## 9. Key Files Reference

| File                                   | Purpose                                                         |
| -------------------------------------- | --------------------------------------------------------------- |
| `src/lib/pagination.ts`                | All pagination utilities — single source of truth               |
| `src/server/cacheTags.ts`              | All cache tag strings — no magic strings elsewhere              |
| `src/server/fetchWithAuth.ts`          | Authenticated SSR fetch wrapper                                 |
| `src/server/queries/lookupQueries.ts`  | SSR lookup fetches (departments, users, sites, activities)      |
| `src/server/queries/riskQueries.ts`    | SSR risk list and detail queries                                |
| `src/server/actions/riskActions.ts`    | Risk mutations (create, update, delete, status)                 |
| `src/server/actions/controlActions.ts` | Control mutations                                               |
| `src/libs/axios.ts`                    | Authenticated client-side axios instance (CSR fallback fetches) |
| `src/services/usersService.ts`         | `getUsers()` — used in CSR fallbacks                            |
| `src/services/sitesService.ts`         | `getSites()` — used in CSR fallbacks                            |
| `src/services/activitiesService.ts`    | `getActivities()` — used in CSR fallbacks                       |

---

## 10. Anti-Patterns (Forbidden)

```ts
// ❌ Freezes empty array — never updates when props arrive
const [users] = useState<User[]>(ssrUsers)

// ❌ Hardcoded SSR pagination
Page: 1, PageSize: 10

// ❌ Inline pagination math
page + 1
page - 1
Math.max(0, page - 1)

// ❌ axios in Server Actions
import axios from 'axios'  // inside src/server/actions/

// ❌ revalidateTag with second argument
revalidateTag(CACHE_TAGS.risks, 'no-store')

// ❌ Hardcoded sites prop
<HazardModal sites={[]} />  // always empty — use state with CSR fallback

// ❌ Duplicate fetch logic across components
// Each component fetches the same endpoint independently without sharing
```
