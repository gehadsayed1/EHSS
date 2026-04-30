# Filter Architecture

> Filters are URL state. They are never stored independently of the URL.

---

## 1. Core Rule

Every filter MUST:

1. Be stored in the URL as a query param
2. Be initialized from the URL in a `useState` lazy initializer
3. Be synchronized back to the URL on every change
4. Survive page refresh and locale switch

---

## 2. Initializing Filters from URL

```tsx
const searchParams = useSearchParams()

const [filters, setFilters] = useState(() => ({
  status: searchParams.get('status') || '',
  departmentId: searchParams.get('departmentId') || '',
  riskLevel: searchParams.get('riskLevel') || ''
}))

const [search, setSearch] = useState(() => searchParams.get('SearchTerm') || '')
```

The lazy initializer `() => ...` runs only once at mount, reading the current URL.

---

## 3. Syncing Filters to URL

```tsx
useEffect(() => {
  if (hasHydratedRef.current) return // skip during hydration
  const params = new URLSearchParams()

  // Search
  if (search) params.set('SearchTerm', search)

  // Filters
  if (filters.status) params.set('status', filters.status)
  if (filters.departmentId) params.set('departmentId', filters.departmentId)
  if (filters.riskLevel) params.set('riskLevel', filters.riskLevel)

  // Pagination (omit defaults for clean URLs)
  if (page > 0) params.set('page', String(toUrlPage(page)))
  if (pageSize !== DEFAULT_PAGE_SIZE) params.set('pageSize', String(pageSize))

  router.replace(`?${params.toString()}`, { scroll: false })
}, [search, filters, page, pageSize])
```

---

## 4. Resetting Page on Filter Change

When a filter changes, always reset to page 0 (first page):

```tsx
const handleStatusChange = (value: string) => {
  setFilters(prev => ({ ...prev, status: value }))
  setPage(0) // ✅ reset to first page
}

const handleSearchChange = (value: string) => {
  setSearch(value)
  setPage(0) // ✅ reset to first page
}
```

---

## 5. Passing Filters to SSR Query

The SSR page reads all filter params and passes them to the server query. Use `Promise.allSettled` — never `Promise.all`:

```tsx
// page.tsx
const params = await searchParams

// Status values may need mapping from numeric string to API string
const STATUS_MAP: Record<string, string> = {
  '0': 'open',
  '1': 'inprogress',
  '2': 'monitored',
  '3': 'closed'
}

const [initialDataResult] = await Promise.allSettled([
  fetchRisks({
    Page: parsePage(params),
    PageSize: parsePageSize(params),
    SearchTerm: typeof params.SearchTerm === 'string' ? params.SearchTerm : undefined,
    status:
      typeof params.status === 'string' && params.status !== ''
        ? (STATUS_MAP[params.status] ?? params.status)
        : undefined,
    departmentId: typeof params.departmentId === 'string' ? params.departmentId : undefined
  })
])

const initialData = initialDataResult.status === 'fulfilled' ? initialDataResult.value : undefined
```

---

## 6. Risk Register Filters

| Filter     | URL Param      | Type            | Values                                                       |
| ---------- | -------------- | --------------- | ------------------------------------------------------------ |
| Search     | `SearchTerm`   | string          | Free text                                                    |
| Status     | `status`       | string (number) | `'0'` Open, `'1'` In Progress, `'2'` Monitored, `'3'` Closed |
| Department | `departmentId` | string (UUID)   | Department ID                                                |
| Risk Level | `riskLevel`    | string (number) | `'0'` Low, `'1'` Medium, `'2'` High, `'3'` Very High         |

---

## 7. Filter UI Component (`RiskTableFilters.tsx`)

The filter bar is a separate presentational component that receives values and callbacks:

```tsx
type RiskTableFiltersProps = {
  search: string
  statusFilter: string
  departmentFilter: string
  departments: Department[]
  onSearchChange: (value: string) => void
  onStatusChange: (value: string) => void
  onDepartmentChange: (value: string) => void
  onClearAll: () => void
  totalCount: number
  loading: boolean
}
```

The container (`RiskListTable`) owns the state; the filter component is purely presentational.

---

## 8. Clear All Filters

```tsx
const handleClearAll = () => {
  setSearch('')
  setFilters({ status: '', departmentId: '', riskLevel: '' })
  setPage(0)
}
```

---

## 9. Locale Switch Preservation

When the user switches language, the full query string MUST be preserved.

This is handled in `LanguageDropdown.tsx`:

```tsx
// ✅ Correct — preserves all query params
const currentSearch = window.location.search
const newPath = `/${newLocale}${pathname}${currentSearch}`
router.push(newPath)

// ❌ Forbidden — drops all filters
router.push(`/${newLocale}${pathname}`)
```

Result: switching from `/en/risk-management/risk-listing?status=0&page=2` to Arabic gives `/ar/risk-management/risk-listing?status=0&page=2`.

---

## 10. Filter Params by Sub-Module

| Sub-Module    | Filter Params                                                                                     |
| ------------- | ------------------------------------------------------------------------------------------------- |
| Risk Register | `SearchTerm`, `status`, `departmentId`, `riskLevel`                                               |
| Controls      | `SearchTerm`, `controlType`, `verificationStatus`, `responsibleUserId`, `responsibleDepartmentId` |
| Hazards       | `SearchTerm`, `status`, `source`                                                                  |
| JSA           | `SearchTerm`, `status`, `departmentId`                                                            |
| Reviews       | `SearchTerm`, `status`                                                                            |
