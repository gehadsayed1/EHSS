# Listing Tables Architecture

> Reference implementation: `src/views/smss/module6/list/RiskListTable.tsx` + `RiskTable.tsx`

---

## 1. Container / Presentational Split

Every listing follows a strict two-component pattern:

| Component        | Role                                          | Has State? | Fetches? |
| ---------------- | --------------------------------------------- | ---------- | -------- |
| `*ListTable.tsx` | Container — owns all state, fetching, dialogs | ✅         | ✅       |
| `*Table.tsx`     | Presentational — renders rows, pagination     | ❌         | ❌       |

The presentational table receives everything as props and surfaces interactions via callbacks.

```tsx
// Presentational table — zero state, zero fetching
type Props = {
  rows: RiskListItemDTO[]
  totalRows: number
  page: number
  pageSize: number
  loading: boolean
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  onEdit: (item: RiskListItemDTO) => void
  onDelete: (item: RiskListItemDTO) => void
}
```

---

## 2. State Initialization (URL-First)

All state MUST be initialized from the URL. Never use hardcoded defaults.

```tsx
const searchParams = useSearchParams()

// ✅ CORRECT — initialize from URL
const [page, setPage] = useState(() => toUiPage(parsePage(Object.fromEntries(searchParams))))
const [pageSize, setPageSize] = useState(() => parsePageSize(Object.fromEntries(searchParams)))
const [search, setSearch] = useState(() => searchParams.get('SearchTerm') || '')
const [filters, setFilters] = useState(() => ({
  status: searchParams.get('status') || '',
  departmentId: searchParams.get('departmentId') || ''
}))

// ❌ FORBIDDEN — hardcoded defaults
const [page, setPage] = useState(0)
const [pageSize, setPageSize] = useState(10)
```

---

## 3. Pagination Standard

| Layer          | Format               | Utility                   |
| -------------- | -------------------- | ------------------------- |
| URL            | 1-based (`page=1`)   | `toUrlPage(uiPage)`       |
| UI (MUI table) | 0-based (`page={0}`) | `toUiPage(urlPage)`       |
| SSR query      | 1-based              | `parsePage(searchParams)` |
| API call       | 1-based              | `toUrlPage(page)`         |

All utilities live in `src/lib/pagination.ts`. Import only from there.

```ts
import { toUiPage, toUrlPage, parsePage, parsePageSize, DEFAULT_PAGE_SIZE } from '@/lib/pagination'
```

**URL cleanliness rules:**

- Page 1 → no `page` param in URL
- Page 2+ → `?page=2`
- Default page size → no `pageSize` param
- Non-default page size → `?pageSize=25`

---

## 4. URL Sync Effect

After every state change, sync back to the URL:

```tsx
useEffect(() => {
  if (hasHydratedRef.current) return // skip during hydration
  const params = new URLSearchParams()
  if (search) params.set('SearchTerm', search)
  if (filters.status) params.set('status', filters.status)
  if (filters.departmentId) params.set('departmentId', filters.departmentId)
  if (page > 0) params.set('page', String(toUrlPage(page))) // omit page=1
  if (pageSize !== DEFAULT_PAGE_SIZE) params.set('pageSize', String(pageSize)) // omit default
  router.replace(`?${params.toString()}`, { scroll: false })
}, [search, filters, page, pageSize])
```

---

## 5. Data Fetch Function

```tsx
const fetchData = useCallback(async () => {
  setLoading(true)
  try {
    const res = await getModulePaged({
      Page: toUrlPage(page), // 0-based UI → 1-based API
      PageSize: pageSize,
      SearchTerm: search || undefined,
      status: filters.status || undefined,
      departmentId: filters.departmentId || undefined
    })
    setItems(res.items ?? [])
    setTotalCount(res.totalCount ?? 0)
  } catch {
    setSnackbar({ open: true, message: t?.table?.snackbar?.loadFailed ?? 'Load failed', severity: 'error' })
  } finally {
    setLoading(false)
  }
}, [page, pageSize, search, filters])
```

---

## 6. Hydration Guard

```tsx
const hasHydratedRef = useRef(!!initialData)

useEffect(() => {
  if (hasHydratedRef.current) {
    hasHydratedRef.current = false
    return // skip — SSR data already in state
  }
  fetchData()
}, [page, pageSize, search, filters])
```

---

## 7. Table Visual Structure

### Page Header

```tsx
<Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
  <Box>
    <Typography variant='h5' fontWeight={700}>
      {t?.table?.title}
    </Typography>
    <Typography variant='body2' color='text.secondary'>
      {totalCount} {t?.common?.results}
    </Typography>
  </Box>
  <Button variant='contained' startIcon={<i className='ri-add-line' />} onClick={() => setCreateOpen(true)}>
    {t?.table?.addNew}
  </Button>
</Box>
```

### Filter Card

```tsx
<Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
  <CardContent sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap', py: '14px !important' }}>
    <TextField
      size='small'
      placeholder={t?.table?.filter?.searchLabel}
      value={search}
      onChange={e => {
        setSearch(e.target.value)
        setPage(0)
      }}
      InputProps={{
        startAdornment: (
          <InputAdornment position='start'>
            <i className='ri-search-line' />
          </InputAdornment>
        )
      }}
      sx={{ flex: 1, minWidth: 220 }}
    />
    {/* Status / Department filters */}
    <Tooltip title={t?.common?.refresh}>
      <IconButton onClick={fetchData} size='small'>
        <i className='ri-refresh-line' />
      </IconButton>
    </Tooltip>
  </CardContent>
</Card>
```

### Table Card

```tsx
<Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden', borderRadius: '14px' }}>
  <TableContainer component={Paper} elevation={0}>
    <Table sx={{ tableLayout: 'auto', minWidth: 1100 }}>
      <TableHead>
        <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
          {/* Sticky first column */}
          <TableCell
            sx={{
              position: 'sticky',
              left: 0,
              zIndex: 1,
              bgcolor: 'customColors.tableHeaderBg',
              borderRight: '1px solid',
              borderColor: 'divider'
            }}
          >
            {t?.table?.columns?.risk}
          </TableCell>
          {/* ... other columns */}
          {/* Sticky last column (actions) */}
          <TableCell
            sx={{
              position: 'sticky',
              right: 0,
              zIndex: 1,
              bgcolor: 'customColors.tableHeaderBg',
              borderLeft: '1px solid',
              borderColor: 'divider'
            }}
          >
            {t?.table?.columns?.action}
          </TableCell>
        </TableRow>
      </TableHead>
    </Table>
  </TableContainer>
</Card>
```

### Column Header Style

```tsx
sx={{
  fontWeight: 700,
  fontSize: '0.72rem',
  textTransform: 'uppercase',
  letterSpacing: 0.7,
  color: 'text.secondary',
  py: 1.5,
  px: 2,
  whiteSpace: 'nowrap',
}}
```

---

## 8. Risk Register Columns

| Column                 | Content                                       |
| ---------------------- | --------------------------------------------- |
| Risk (sticky left)     | Risk number (monospace) + title EN + title AR |
| Scope                  | Location icon + name, Department icon + name  |
| Hazard                 | Hazard icon image                             |
| Owner                  | Avatar + name                                 |
| Status                 | Inline `<Select>` for status change           |
| Created                | Date + created-by name                        |
| Actions (sticky right) | View, Edit, Delete icon buttons               |

---

## 9. Empty & Loading States

```tsx
// Loading
<Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
  <CircularProgress size={36} />
</Box>

// Empty (no data, no filters)
<Card elevation={0} sx={{ border: '2px dashed', borderColor: 'divider', borderRadius: 2, textAlign: 'center', py: 8 }}>
  <i className='ri-file-search-line' style={{ fontSize: 32, opacity: 0.4 }} />
  <Typography variant='h6' fontWeight={600} color='text.secondary'>{t?.table?.noRisks}</Typography>
  <Button variant='contained' onClick={() => setCreateOpen(true)}>{t?.table?.addNew}</Button>
</Card>

// Empty (filters active)
<Typography>{t?.common?.noResults}</Typography>
<Typography color='text.disabled'>{t?.common?.noResultsHint}</Typography>
```

---

## 10. Pagination Component

```tsx
<TablePagination
  component='div'
  count={totalRows}
  page={page} // 0-based
  rowsPerPage={pageSize}
  onPageChange={(_, newPage) => {
    setPage(newPage)
  }}
  onRowsPerPageChange={e => {
    setPageSize(Number(e.target.value))
    setPage(0)
  }}
  rowsPerPageOptions={[10, 25, 50, 100]}
/>
```

---

## 11. Snackbar Feedback

```tsx
const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
  open: false, message: '', severity: 'success'
})

<Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar(s => ({ ...s, open: false }))}>
  <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
</Snackbar>
```
