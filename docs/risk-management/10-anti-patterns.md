# Anti-Patterns — What NOT to Do

> These patterns are strictly forbidden. If you see them, refactor.

---

## 1. Inline Pagination Math

```ts
// ❌ FORBIDDEN
Page: page + 1
Page: page - 1
Math.max(0, page - 1)
page !== 10 // comparing against magic number

// ✅ CORRECT
Page: toUrlPage(page)
pageSize !== DEFAULT_PAGE_SIZE
```

All pagination logic goes through `src/lib/pagination.ts`.

---

## 2. Hardcoded SSR Defaults

```ts
// ❌ FORBIDDEN — ignores URL state
Page: 1,
PageSize: 10,

// ✅ CORRECT
Page: parsePage(params),
PageSize: parsePageSize(params),
```

---

## 3. Non-URL Filter State

```ts
// ❌ FORBIDDEN — filter state not in URL
const [status, setStatus] = useState('open') // not from URL

// ✅ CORRECT
const [status, setStatus] = useState(() => searchParams.get('status') || '')
```

---

## 4. Hardcoded Initial State

```ts
// ❌ FORBIDDEN
const [page, setPage] = useState(0)
const [pageSize, setPageSize] = useState(10)

// ✅ CORRECT
const [page, setPage] = useState(() => toUiPage(parsePage(Object.fromEntries(searchParams))))
const [pageSize, setPageSize] = useState(() => parsePageSize(Object.fromEntries(searchParams)))
```

---

## 5. axios in UI for Mutations

```ts
// ❌ FORBIDDEN — axios mutation in a component
const handleDelete = async () => {
  await axios.delete(`/Risk/${id}`)
  fetchData()
}

// ✅ CORRECT — Server Action
const handleDelete = async () => {
  const result = await deleteRiskAction(id)
  if (result.success) fetchData()
}
```

---

## 6. `revalidateTag` with Second Argument

```ts
// ❌ FORBIDDEN — second argument is invalid in Next.js
revalidateTag(CACHE_TAGS.risks, 'no-store')

// ✅ CORRECT
updateTag(CACHE_TAGS.risks)
```

---

## 7. Magic Cache Tag Strings

```ts
// ❌ FORBIDDEN — magic string
next: {
  tags: ['risks']
}
updateTag('risk-123')

// ✅ CORRECT
next: {
  tags: [CACHE_TAGS.risks]
}
updateTag(CACHE_TAGS.riskById(id))
```

---

## 8. Using Full DTO in Tables

```ts
// ❌ FORBIDDEN — heavy DTO in table rows
const [risks, setRisks] = useState<RiskDataType[]>([])

// ✅ CORRECT — lean DTO for tables
const [risks, setRisks] = useState<RiskListItemDTO[]>([])
```

---

## 9. Sending List DTO to Edit Form

```ts
// ❌ FORBIDDEN — list DTO doesn't have all fields
setSelectedRisk(listItem)
setModalOpen(true)

// ✅ CORRECT — fetch full detail first
const full = await getRiskById(listItem.id)
setSelectedRisk(full)
setModalOpen(true)
```

---

## 10. Frozen useState with SSR Prop

```ts
// ❌ FORBIDDEN — frozen at mount, never updates if prop arrives late
const [users, setUsers] = useState<User[]>(ssrUsers)

// ✅ CORRECT — seed + CSR fallback
const [users, setUsers] = useState<User[]>(ssrUsers)
useEffect(() => {
  if (ssrUsers.length === 0) {
    getUsers()
      .then(u => {
        if (u.length > 0) setUsers(u)
      })
      .catch(() => {})
  }
}, [])
```

---

## 11. Dropping Query Params on Locale Switch

```ts
// ❌ FORBIDDEN — loses all filters
router.push(`/${newLocale}${pathname}`)

// ✅ CORRECT — preserves full query string
router.push(`/${newLocale}${pathname}${window.location.search}`)
```

---

## 12. Duplicate Fetch Logic

```ts
// ❌ FORBIDDEN — same endpoint fetched in 3 components independently
// ComponentA: useEffect(() => axios.get('/Departments/paged'))
// ComponentB: useEffect(() => axios.get('/Departments/paged'))
// ComponentC: useEffect(() => axios.get('/Departments/paged'))

// ✅ CORRECT — fetch once in SSR page, pass as props
// page.tsx: const departments = await fetchDepartments()
// <ComponentA departments={departments} />
// <ComponentB departments={departments} />
```

---

## 13. Hardcoded Sites Prop

```tsx
// ❌ FORBIDDEN — always empty
<HazardModal sites={[]} />

// ✅ CORRECT — pass SSR-fetched sites with CSR fallback
<HazardModal sites={sites} />
// where `sites` is state seeded from SSR props with CSR fallback
```

---

## 14. `window.confirm` for Delete

```ts
// ❌ FORBIDDEN — not translatable, not styleable, not testable
if (window.confirm('Are you sure?')) {
  deleteRisk(id)
}

// ✅ CORRECT — MUI Dialog
setDeleteTarget(item)
setDeleteDialogOpen(true)
```

---

## 15. Importing `serverFetch` in Client Components

```ts
// ❌ FORBIDDEN — serverFetch calls getServerSession which is server-only
import { serverFetch } from '@/server/fetchWithAuth' // in a 'use client' file

// ✅ CORRECT — use axios in client components for reads
import axiosInstance from '@/libs/axios'
```
