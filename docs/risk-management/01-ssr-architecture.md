# SSR Architecture — Risk Management Module

> The gold standard pattern for all Risk Management pages.
> Every new sub-module MUST follow this exactly.

---

## 1. The Two-Layer Model

```
SSR Layer (page.tsx)
  └── serverFetch() via src/server/queries/*.ts
        ↓ tagged with CACHE_TAGS.*
        ↓ passes initialData + lookup props
Client Layer (ListTable component)
  └── seeds state from SSR props
  └── hasHydratedRef skips first fetch
  └── subsequent interactions → axios (CSR)
  └── mutations → Server Actions only
```

**SSR is the fast path.** Data arrives with the HTML — no loading spinner on first load.
**CSR is the safety net.** If SSR fails (auth timing, network), the component fetches on mount via `sharedCacheUtils`.

---

## 2. SSR Page Pattern (`page.tsx`)

Every listing page follows this exact template:

```tsx
// src/app/[lang]/(modules)/risk-management/[module]/page.tsx
import { parsePage, parsePageSize } from '@/lib/pagination'
import { fetchModulePaged } from '@/server/queries/moduleQueries'
import { fetchDepartments, fetchUsers, fetchSites, fetchActivities } from '@/server/queries/lookupQueries'

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

const ModulePage = async ({ searchParams }: Props) => {
  // ✅ REQUIRED: await searchParams (Next.js 16 async searchParams)
  const params = await searchParams

  // ✅ REQUIRED: Promise.allSettled — partial failures never break the page
  const [initialDataResult, departmentsResult, usersResult, sitesResult, activitiesResult] = await Promise.allSettled([
    fetchModulePaged({
      Page: parsePage(params), // ✅ NEVER hardcode Page: 1
      PageSize: parsePageSize(params), // ✅ NEVER hardcode PageSize: 10
      SearchTerm: typeof params.SearchTerm === 'string' ? params.SearchTerm : undefined,
      status: typeof params.status === 'string' ? params.status : undefined,
      departmentId: typeof params.departmentId === 'string' ? params.departmentId : undefined
    }),
    fetchDepartments(),
    fetchUsers(),
    fetchSites(),
    fetchActivities()
  ])

  // Extract values — failed fetches fall back to safe defaults
  const initialData = initialDataResult.status === 'fulfilled' ? initialDataResult.value : undefined
  const departments = departmentsResult.status === 'fulfilled' ? departmentsResult.value : []
  const users = usersResult.status === 'fulfilled' ? usersResult.value : []
  const sites = sitesResult.status === 'fulfilled' ? sitesResult.value : []
  const activities = activitiesResult.status === 'fulfilled' ? activitiesResult.value : []

  return (
    <ModuleListTable
      initialData={initialData}
      departments={departments}
      users={users}
      sites={sites}
      activities={activities}
    />
  )
}

export default ModulePage
```

### Rules

- Always `await searchParams` — Next.js 16 makes it a Promise
- Always use `parsePage(params)` and `parsePageSize(params)` — never hardcode
- Always use `Promise.allSettled` — never `Promise.all` (one failure would break the whole page)
- Extract values from `allSettled` results with `status === 'fulfilled'` checks
- Pass all filter params from `params` into the server query
- Status values may need mapping (e.g. `'0'` → `'open'`) — define a `STATUS_MAP` constant

---

## 3. Server Query Pattern (`src/server/queries/*.ts`)

```ts
// src/server/queries/riskQueries.ts
import { serverFetch, buildQuery } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import type { RiskListResponse, RiskParams } from '@/services/riskService'

export async function fetchRisks(params: RiskParams = {}): Promise<RiskListResponse> {
  const query = buildQuery({
    Page: params.Page,
    PageSize: params.PageSize,
    SearchTerm: params.SearchTerm,
    status: params.status,
    departmentId: params.departmentId,
    SortBy: params.SortBy,
    SortOrder: params.SortOrder,
    riskLevel: params.riskLevel
  })

  return serverFetch<RiskListResponse>(`/Risk/paged${query}`, {
    next: { tags: [CACHE_TAGS.risks] } // ✅ REQUIRED: cache tag
  })
}

export async function fetchRiskById(id: string): Promise<RiskDataType> {
  return serverFetch<RiskDataType>(`/Risk/${id}`, {
    next: { tags: [CACHE_TAGS.riskById(id)] }
  })
}
```

### Rules

- MUST use `serverFetch` from `src/server/fetchWithAuth.ts`
- MUST include `next: { tags: [CACHE_TAGS.*] }` on every fetch
- MUST NOT be imported in `'use client'` files
- Use `buildQuery()` to build query strings — never manual string concatenation
- Export types alongside functions so consumers don't need a second import

---

## 4. `serverFetch` and `buildQuery`

Located at `src/server/fetchWithAuth.ts`.

```ts
// Authenticated SSR fetch — server-only
serverFetch<T>(path: string, options?: FetchOptions): Promise<T>

// Build query string, omitting undefined/null/empty values
buildQuery({ Page: 1, PageSize: 10, SearchTerm: undefined })
// → '?Page=1&PageSize=10'
```

- Reads `API_URL` or `NEXT_PUBLIC_API_URL` from env
- Attaches `Authorization: Bearer <token>` from `getServerSession()`
- Default: `next: { revalidate: 0 }` — always fresh unless overridden
- Throws on non-2xx with structured error message
- Returns `undefined` for 204 No Content

---

## 5. Lookup Queries (`src/server/queries/lookupQueries.ts`)

| Function             | Endpoint                                     | Revalidate         | Cache Tag                |
| -------------------- | -------------------------------------------- | ------------------ | ------------------------ |
| `fetchDepartments()` | `GET /Departments/paged?Page=1&PageSize=500` | `0` (always fresh) | `CACHE_TAGS.departments` |
| `fetchUsers()`       | `GET /Users/paged?Page=1&PageSize=500`       | `0` (always fresh) | `CACHE_TAGS.users`       |
| `fetchSites()`       | `GET /Sites/paged?Page=1&PageSize=500`       | `300s`             | `CACHE_TAGS.sites`       |
| `fetchActivities()`  | `GET /Lookup/activities`                     | `300s`             | `CACHE_TAGS.activities`  |

`revalidate: 0` for users/departments — critical for form dropdowns (must always be current).
`revalidate: 300` for sites/activities — change infrequently.

All functions use internal `try/catch` returning `[]` so a failed lookup never breaks the page render.

---

## 6. CSR Fallback Pattern (`sharedCacheUtils`)

When SSR fails (auth timing, network error), the component falls back to client-side fetching via `src/services/sharedCacheUtils.ts`. This module provides in-memory cached versions of all lookup fetches with a 5-minute TTL.

```tsx
// In the client component (e.g. RiskListTable)
import { getUsersCached, getDepartmentsCached, getSitesCached, getActivitiesCached } from '@/services/sharedCacheUtils'

const [departments, setDepartments] = useState(ssrDepartments)
const [users, setUsers] = useState(ssrUsers)

useEffect(() => {
  if (ssrDepartments.length > 0) {
    setDepartments(ssrDepartments)
  } else {
    getDepartmentsCached().then(d => setDepartments(d))
  }
}, [ssrDepartments])

useEffect(() => {
  if (ssrUsers.length > 0) {
    setUsers(ssrUsers)
  } else {
    getUsersCached().then(u => setUsers(u))
  }
}, [ssrUsers])
```

### Rules

- SSR props are renamed `ssrXxx` to distinguish from local state
- CSR only fires when `ssrXxx.length === 0`
- Always use `sharedCacheUtils` functions — never raw axios in the fallback
- The cache TTL is 5 minutes — stale data is acceptable for lookups

---

## 7. Hydration Guard

Every listing table uses `hasHydratedRef` to skip the first client fetch when SSR `initialData` is provided:

```ts
const hasHydratedRef = useRef(initialData !== undefined)

useEffect(() => {
  if (hasHydratedRef.current) {
    hasHydratedRef.current = false
    return // skip — SSR data already in state
  }
  fetchData()
}, [page, pageSize, search, filters])
```

Also handle the case where SSR re-renders with new `initialData` (e.g. after locale switch):

```ts
const prevInitialDataRef = useRef(initialData)

useEffect(() => {
  if (initialData && initialData !== prevInitialDataRef.current) {
    prevInitialDataRef.current = initialData
    setData(initialData.items ?? [])
    setTotalRows(initialData.totalCount ?? 0)
    hasHydratedRef.current = false
  }
}, [initialData])
```

---

## 8. SSR Entry Points Reference

| Page                              | SSR Fetches                                  |
| --------------------------------- | -------------------------------------------- |
| `risk-listing/page.tsx`           | risks, departments, users, sites, activities |
| `controls-management/page.tsx`    | controls (fan-out), users, departments       |
| `hazard-identification/page.tsx`  | hazards, sites                               |
| `job-risk-analysis/page.tsx`      | JSAs, departments, sites                     |
| `risk-review-monitoring/page.tsx` | reviews                                      |
| `statistics/page.tsx`             | statistics aggregate                         |

---

## 9. Cache Invalidation

All mutations go through Server Actions. After every write, `updateTag()` busts the relevant cache:

```ts
// ✅ Correct — single argument, Next.js 16+
updateTag(CACHE_TAGS.risks)
updateTag(CACHE_TAGS.riskById(id))

// ❌ Forbidden — second argument is invalid
revalidateTag(tag, 'no-store')
```

Always use `updateTag` (imported from `'next/cache'`), not `revalidateTag`.

See `08-cache-tags.md` for the full invalidation matrix.
