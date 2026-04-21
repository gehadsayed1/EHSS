# Risk Management Module — Table & Listing Design Golden Prompt (v1.0)

## Context

Next.js 15 app, MUI v6, TypeScript, custom i18n via `DictionaryContext` + `useRiskTranslations` hook.
Translations live in `src/data/dictionaries/en.json` and `ar.json` under the `risk` namespace.
Access pattern: `t?.table?.columns?.myKey ?? 'Fallback'`

The Risk Management module lives at `src/views/smss/module6/`.
The **RiskListTable** + **RiskTable** are the gold reference implementation for listing design.

---

## SSR Architecture (MANDATORY for every listing)

Every listing page MUST follow this exact pattern:

### SSR Page (`page.tsx`)

```tsx
// app/[lang]/(modules)/risk-management/[module]/page.tsx
import { parsePage, parsePageSize } from '@/lib/pagination'

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

const ModulePage = async ({ searchParams }: Props) => {
  const params = await searchParams

  const [initialData, ...lookups] = await Promise.all([
    fetchModulePaged({
      Page: parsePage(params), // ✅ NEVER hardcode Page: 1
      PageSize: parsePageSize(params), // ✅ NEVER hardcode PageSize: 10
      SearchTerm: typeof params.SearchTerm === 'string' ? params.SearchTerm : undefined
      // ...other filters from params
    }).catch(() => undefined),
    fetchDepartments(),
    fetchUsers()
    // ...other lookups
  ])

  return <ModuleListTable initialData={initialData} departments={departments} users={users} />
}
```

**Rules:**

- Always `await searchParams` (Next.js 15 async searchParams)
- Always use `parsePage(params)` and `parsePageSize(params)` — never hardcode
- Always `.catch(() => undefined)` on the data fetch for graceful fallback
- Always fetch lookups in parallel with `Promise.all`

---

## Client Table Architecture (MANDATORY)

### State Initialization

```tsx
const searchParams = useSearchParams()

// ✅ CORRECT — initialize from URL
const [page, setPage] = useState(() => toUiPage(parsePage(Object.fromEntries(searchParams))))
const [pageSize, setPageSize] = useState(() => parsePageSize(Object.fromEntries(searchParams)))
const [search, setSearch] = useState(() => searchParams.get('SearchTerm') || '')
const [statusFilter, setStatusFilter] = useState<number | ''>(() => {
  const s = searchParams.get('status')
  return s !== null && s !== '' ? Number(s) : ''
})

// ❌ FORBIDDEN — never initialize with hardcoded defaults
const [page, setPage] = useState(0)
const [pageSize, setPageSize] = useState(10)
```

### Hydration Guard (MANDATORY)

```tsx
const hasHydratedRef = useRef(!!initialData)

useEffect(() => {
  if (hasHydratedRef.current) {
    hasHydratedRef.current = false
    return // Skip first fetch — SSR data already provided
  }
  fetchData()
}, [page, pageSize, search, statusFilter, ...otherFilters])
```

### URL Sync Effect (MANDATORY)

```tsx
useEffect(() => {
  if (hasHydratedRef.current) return
  const params = new URLSearchParams()
  if (search) params.set('SearchTerm', search)
  if (statusFilter !== '') params.set('status', String(statusFilter))
  if (page > 0) params.set('page', String(toUrlPage(page))) // ✅ omit page=1
  if (pageSize !== DEFAULT_PAGE_SIZE) params.set('pageSize', String(pageSize)) // ✅ omit default
  router.replace(`?${params.toString()}`, { scroll: false })
}, [search, statusFilter, page, pageSize])
```

### Data Fetch

```tsx
const fetchData = useCallback(async () => {
  setLoading(true)
  try {
    const res = await getModulePaged({
      Page: toUrlPage(page), // ✅ 0-based UI → 1-based API
      PageSize: pageSize,
      SearchTerm: search || undefined,
      status: statusFilter !== '' ? String(statusFilter) : undefined
    })
    setItems(res.items || [])
    setTotalCount(res.totalCount || 0)
  } catch {
    setSnackbar({ open: true, message: t?.module?.snackbar?.loadFailed ?? '...', severity: 'error' })
  } finally {
    setLoading(false)
  }
}, [page, pageSize, search, statusFilter])
```

---

## Table Visual Design System

### Page Header

```tsx
<Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
  <Box>
    <Typography variant='h5' fontWeight={700}>
      {t?.module?.title}
    </Typography>
    <Typography variant='body2' color='text.secondary' sx={{ mt: 0.25 }}>
      {t?.module?.subtitle}
    </Typography>
  </Box>
  <Button
    variant='contained'
    startIcon={<i className='ri-add-line' />}
    onClick={() => setCreateOpen(true)}
    sx={{ textTransform: 'none', fontWeight: 600 }}
  >
    {t?.module?.createButton}
  </Button>
</Box>
```

### Filter Card

```tsx
<Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
  <CardContent sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap', py: '14px !important' }}>
    {/* Search */}
    <TextField
      size='small'
      placeholder={t?.module?.searchPlaceholder}
      value={search}
      onChange={e => {
        setSearch(e.target.value)
        setPage(0)
      }}
      InputProps={{
        startAdornment: (
          <InputAdornment position='start'>
            <i className='ri-search-line' style={{ fontSize: 16, opacity: 0.5 }} />
          </InputAdornment>
        )
      }}
      sx={{ flex: 1, minWidth: 220 }}
    />

    {/* Status filter */}
    <FormControl size='small' sx={{ minWidth: 160 }}>
      <InputLabel>{t?.table?.columns?.status}</InputLabel>
      <Select
        label={t?.table?.columns?.status}
        value={statusFilter}
        onChange={e => {
          setStatusFilter(e.target.value as number | '')
          setPage(0)
        }}
      >
        <MenuItem value=''>{t?.module?.statusFilter?.all}</MenuItem>
        {/* ...status options */}
      </Select>
    </FormControl>

    {/* Refresh */}
    <Tooltip title={t?.common?.refresh}>
      <IconButton onClick={fetchData} size='small' sx={{ color: 'text.secondary' }}>
        <i className='ri-refresh-line' />
      </IconButton>
    </Tooltip>

    {/* Result count */}
    {!loading && (
      <>
        <Divider orientation='vertical' flexItem sx={{ display: { xs: 'none', sm: 'block' } }} />
        <Typography variant='caption' color='text.disabled' sx={{ whiteSpace: 'nowrap' }}>
          {totalCount} {totalCount !== 1 ? t?.common?.resultsPlural : t?.common?.results}
        </Typography>
      </>
    )}
  </CardContent>
</Card>
```

### Table Container

```tsx
<Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
  <TableContainer component={Paper} elevation={0}>
    <Table>
      <TableHead>
        <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
          {columns.map(col => (
            <TableCell
              key={col.key}
              sx={{
                fontWeight: 600,
                fontSize: '0.8rem',
                textTransform: 'uppercase',
                letterSpacing: 0.5,
                py: 1.75
              }}
            >
              {col.label}
            </TableCell>
          ))}
          <TableCell
            align='center'
            sx={{
              fontWeight: 600,
              fontSize: '0.8rem',
              textTransform: 'uppercase',
              letterSpacing: 0.5,
              py: 1.75,
              width: 100
            }}
          >
            {t?.table?.columns?.action}
          </TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map(row => (
          <TableRow
            key={row.id}
            hover
            onClick={() => navigateTo(row.id)}
            sx={{ cursor: 'pointer', '&:last-child td': { border: 0 }, transition: 'background-color 0.15s' }}
          >
            {/* ...cells */}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </TableContainer>

  <Divider />

  <TablePagination
    component='div'
    count={totalCount}
    page={page}
    onPageChange={(_, p) => setPage(p)}
    rowsPerPage={pageSize}
    onRowsPerPageChange={e => {
      setPageSize(parseInt(e.target.value))
      setPage(0)
    }}
    rowsPerPageOptions={[5, 10, 25, 50]}
    labelRowsPerPage={dictionary['shared']?.Rows_Per_Page}
    labelDisplayedRows={({ from, to, count }) => `${from}-${to} ${dictionary['shared']?.of} ${count}`}
    sx={{ borderTop: 0 }}
  />
</Card>
```

---

## Column Cell Patterns

### Number/ID Cell (first column — always monospace)

```tsx
// Risk number
<TableCell sx={{ py: 2, minWidth: 110 }}>
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
    <i className='ri-error-warning-line' style={{ fontSize: 13, color: 'var(--mui-palette-primary-main)', opacity: 0.8 }} />
    <Typography variant='caption' color='primary.main' fontWeight={700} sx={{ fontFamily: 'monospace' }}>
      {row.riskNumber}
    </Typography>
  </Box>
</TableCell>

// Hazard number
<TableCell sx={{ py: 2, minWidth: 110 }}>
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
    <i className='ri-alert-line' style={{ fontSize: 13, color: 'var(--mui-palette-warning-main)', opacity: 0.8 }} />
    <Typography variant='caption' color='warning.dark' fontWeight={700} sx={{ fontFamily: 'monospace' }}>
      {row.hazardNumber}
    </Typography>
  </Box>
</TableCell>

// Control number
<TableCell sx={{ py: 2, minWidth: 110 }}>
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
    <i className='ri-shield-check-line' style={{ fontSize: 13, color: 'var(--mui-palette-success-main)', opacity: 0.8 }} />
    <Typography variant='caption' color='success.dark' fontWeight={700} sx={{ fontFamily: 'monospace' }}>
      {row.controlNumber}
    </Typography>
  </Box>
</TableCell>

// JSA number
<TableCell sx={{ py: 2, minWidth: 110 }}>
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
    <i className='ri-file-list-3-line' style={{ fontSize: 13, color: 'var(--mui-palette-primary-main)', opacity: 0.8 }} />
    <Typography variant='caption' color='primary.main' fontWeight={700} sx={{ fontFamily: 'monospace' }}>
      {row.jsaNumber}
    </Typography>
  </Box>
</TableCell>
```

### Title Cell (bilingual EN + AR)

```tsx
<TableCell sx={{ py: 2, maxWidth: 280 }}>
  <Typography variant='body2' fontWeight={600} noWrap>
    {row.title}
  </Typography>
  {row.titleAr && (
    <Typography variant='caption' color='text.secondary' dir='rtl' display='block' noWrap>
      {row.titleAr}
    </Typography>
  )}
</TableCell>
```

### Scope Cell (location + department with icons)

```tsx
<TableCell sx={{ py: 2, minWidth: 160 }}>
  {row.locationName && (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.5 }}>
      <i className='ri-map-pin-line' style={{ fontSize: 13, opacity: 0.5 }} />
      <Typography variant='body2' color='text.secondary' noWrap>
        {row.locationName}
      </Typography>
    </Box>
  )}
  {row.departmentName && (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
      <i className='ri-building-line' style={{ fontSize: 13, opacity: 0.5 }} />
      <Typography variant='body2' color='text.secondary' noWrap>
        {row.departmentName}
      </Typography>
    </Box>
  )}
  {!row.locationName && !row.departmentName && (
    <Typography variant='body2' color='text.disabled'>
      —
    </Typography>
  )}
</TableCell>
```

### Status Chip Cell

```tsx
<TableCell sx={{ py: 2 }}>
  <Chip
    label={row.statusName ?? t?.enums?.riskStatus?.[String(row.status)] ?? ''}
    color={getStatusColor(row.status)} // 'success' | 'warning' | 'error' | 'default'
    variant='tonal'
    size='small'
    sx={{ fontWeight: 600 }}
  />
</TableCell>
```

### Linked Risk Cell (with EN + AR names)

```tsx
<TableCell sx={{ py: 2, minWidth: 200 }}>
  {row.riskRegisterId ? (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
      {row.riskNumber && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <i className='ri-links-line' style={{ fontSize: 12, color: 'var(--mui-palette-primary-main)' }} />
          <Typography variant='caption' color='primary.main' fontWeight={700} sx={{ fontFamily: 'monospace' }}>
            {row.riskNumber}
          </Typography>
        </Box>
      )}
      <Typography variant='body2' fontWeight={500} noWrap sx={{ maxWidth: 200 }}>
        {row.riskTitle || '—'}
      </Typography>
      {row.riskTitleAr && (
        <Typography variant='caption' color='text.secondary' dir='rtl' display='block' noWrap sx={{ maxWidth: 200 }}>
          {row.riskTitleAr}
        </Typography>
      )}
    </Box>
  ) : (
    // Inline link UI — see LinkedRiskCell pattern
    <LinkButton onClick={() => handleLink(row)} label={t?.module?.linkRisk ?? 'Link to Risk'} />
  )}
</TableCell>
```

### Responsible User Cell (with avatar)

```tsx
<TableCell sx={{ py: 2 }}>
  {row.responsibleUserName ? (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Avatar sx={{ width: 28, height: 28, bgcolor: 'primary.main', fontSize: '0.7rem', fontWeight: 700 }}>
        {row.responsibleUserName.charAt(0).toUpperCase()}
      </Avatar>
      <Box>
        <Typography variant='body2' noWrap>
          {row.responsibleUserName}
        </Typography>
        {row.responsibleDepartmentName && (
          <Typography variant='caption' color='text.disabled' noWrap>
            {row.responsibleDepartmentName}
          </Typography>
        )}
      </Box>
    </Box>
  ) : (
    <Typography variant='body2' color='text.disabled'>
      —
    </Typography>
  )}
</TableCell>
```

### Date Cell (with icon)

```tsx
<TableCell sx={{ py: 2 }}>
  {row.dueDate ? (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
      <i className='ri-calendar-check-line' style={{ fontSize: 13, opacity: 0.5 }} />
      <Typography variant='body2'>{new Date(row.dueDate).toLocaleDateString()}</Typography>
    </Box>
  ) : (
    <Typography variant='body2' color='text.disabled'>
      —
    </Typography>
  )}
</TableCell>
```

### Created By Cell (date + user with icons)

```tsx
<TableCell sx={{ py: 2 }}>
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.25 }}>
    <i className='ri-calendar-line' style={{ fontSize: 13, opacity: 0.5 }} />
    <Typography variant='body2'>{new Date(row.createdAt).toLocaleDateString()}</Typography>
  </Box>
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
    <i className='ri-user-line' style={{ fontSize: 13, opacity: 0.5 }} />
    <Typography variant='caption' color='text.disabled'>
      {row.createdByName}
    </Typography>
  </Box>
</TableCell>
```

### Count Chip Cell (steps, controls, etc.)

```tsx
<TableCell sx={{ py: 2 }}>
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
    <i className='ri-list-ordered' style={{ fontSize: 14, opacity: 0.5 }} />
    <Chip
      label={row.steps?.length ?? 0}
      size='small'
      variant='tonal'
      color='primary'
      sx={{ fontWeight: 600, minWidth: 32 }}
    />
  </Box>
</TableCell>
```

### Source Chip Cell

```tsx
<TableCell sx={{ py: 2 }}>
  {row.source ? (
    <Chip label={row.source} size='small' variant='outlined' sx={{ fontWeight: 600, fontSize: '0.72rem' }} />
  ) : (
    <Typography variant='body2' color='text.disabled'>
      —
    </Typography>
  )}
</TableCell>
```

### Verification Status Cell

```tsx
const getVerificationChip = (status?: number) => {
  if (status === 2)
    return {
      label: t?.controls?.verification?.verified ?? 'Verified',
      color: 'success' as const,
      icon: 'ri-checkbox-circle-line'
    }
  if (status === 1)
    return {
      label: t?.controls?.verification?.inProgress ?? 'In Progress',
      color: 'warning' as const,
      icon: 'ri-loader-4-line'
    }
  return {
    label: t?.controls?.verification?.notVerified ?? 'Not Verified',
    color: 'error' as const,
    icon: 'ri-close-circle-line'
  }
}

;<TableCell sx={{ py: 2 }}>
  <Chip
    icon={<i className={chip.icon} style={{ fontSize: 12, marginLeft: 4 }} />}
    label={chip.label}
    color={chip.color}
    variant='tonal'
    size='small'
    sx={{ fontWeight: 600, fontSize: '0.72rem' }}
  />
</TableCell>
```

### Actions Cell

```tsx
<TableCell align='center' sx={{ py: 2 }} onClick={e => e.stopPropagation()}>
  <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
    <Tooltip title={t?.module?.tooltips?.viewDetails} arrow>
      <IconButton size='small' onClick={() => navigateTo(row.id)} sx={{ color: 'primary.main' }}>
        <i className='ri-eye-line' style={{ fontSize: 16 }} />
      </IconButton>
    </Tooltip>
    <Tooltip title={t?.common?.edit} arrow>
      <IconButton size='small' onClick={() => handleEdit(row)} sx={{ color: 'warning.main' }}>
        <i className='ri-edit-line' style={{ fontSize: 16 }} />
      </IconButton>
    </Tooltip>
    <Tooltip title={t?.common?.delete} arrow>
      <IconButton size='small' onClick={() => setDeleteTarget(row)} sx={{ color: 'error.main' }}>
        <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
      </IconButton>
    </Tooltip>
  </Box>
</TableCell>
```

---

## Empty State Pattern

```tsx
const EmptyState = ({ hasFilters, onCreateClick, t }) => (
  <Card
    elevation={0}
    sx={{ border: '2px dashed', borderColor: 'divider', borderRadius: 2, textAlign: 'center', py: 8, px: 3 }}
  >
    <Box
      sx={{
        width: 64,
        height: 64,
        borderRadius: '50%',
        bgcolor: 'action.hover',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        mb: 2
      }}
    >
      <i className='ri-[module-icon]-line' style={{ fontSize: 32, opacity: 0.4 }} />
    </Box>
    <Typography variant='h6' fontWeight={600} color='text.secondary' sx={{ mb: 1 }}>
      {hasFilters ? t?.common?.noResults : t?.module?.empty?.title}
    </Typography>
    <Typography variant='body2' color='text.disabled' sx={{ mb: 3, maxWidth: 340, mx: 'auto' }}>
      {hasFilters ? t?.common?.noResultsHint : t?.module?.empty?.message}
    </Typography>
    {!hasFilters && (
      <Button variant='contained' startIcon={<i className='ri-add-line' />} onClick={onCreateClick}>
        {t?.module?.createButton}
      </Button>
    )}
  </Card>
)
```

---

## Icon Reference by Module

| Module  | Number Icon                       | Row Icon                | Status Color Logic                                   |
| ------- | --------------------------------- | ----------------------- | ---------------------------------------------------- |
| Risk    | `ri-error-warning-line` (primary) | `ri-error-warning-line` | 0=success, 1=info, 2=warning, 3=error                |
| Hazard  | `ri-alert-line` (warning)         | `ri-alert-line`         | 0=success, 1=warning, 2=warning, 3=error             |
| Control | `ri-shield-check-line` (success)  | `ri-shield-check-line`  | verification: 0=error, 1=warning, 2=success          |
| JSA     | `ri-file-list-3-line` (primary)   | `ri-file-list-3-line`   | 0=info(draft), 1=success(approved), 2=error(expired) |

---

## Pagination Rules (STRICT)

| Layer               | Format               | Utility             |
| ------------------- | -------------------- | ------------------- |
| URL param           | 1-based (`page=2`)   | `parsePage(params)` |
| MUI TablePagination | 0-based (`page={1}`) | `toUiPage(urlPage)` |
| API / SSR query     | 1-based (`Page: 2`)  | `toUrlPage(uiPage)` |

```ts
// ✅ ALWAYS use these — NEVER inline math
import { toUiPage, toUrlPage, parsePage, parsePageSize, DEFAULT_PAGE_SIZE } from '@/lib/pagination'

// Page 1 → URL clean (no page param)
// Page 2+ → URL has page=2
if (page > 0) params.set('page', String(toUrlPage(page)))
if (pageSize !== DEFAULT_PAGE_SIZE) params.set('pageSize', String(pageSize))
```

---

## Translation Keys Required per Module

Every listing module needs these keys under `risk.[module]`:

```json
{
  "title": "Module Title",
  "subtitle": "Module subtitle description",
  "createButton": "Create [Item]",
  "searchPlaceholder": "Search by...",
  "columns": {
    "[module]Number": "[Module] #",
    "title": "Title",
    "scope": "Scope",
    "status": "Status",
    "created": "Created",
    "actions": "Actions"
  },
  "empty": {
    "title": "No [Items] Found",
    "message": "Start by creating your first [item]."
  },
  "statusFilter": {
    "all": "All Statuses"
  },
  "tooltips": {
    "viewDetails": "View Details",
    "edit": "Edit",
    "delete": "Delete"
  },
  "snackbar": {
    "loadFailed": "Failed to load [items].",
    "deleted": "[Item] deleted successfully.",
    "deleteFailed": "Failed to delete [item].",
    "created": "[Item] created successfully.",
    "updated": "[Item] updated successfully."
  }
}
```

---

## Snackbar Pattern

```tsx
const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
  open: false, message: '', severity: 'success'
})

<Snackbar
  open={snackbar.open}
  autoHideDuration={4000}
  onClose={() => setSnackbar(s => ({ ...s, open: false }))}
  anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
>
  <Alert severity={snackbar.severity} variant='filled' onClose={() => setSnackbar(s => ({ ...s, open: false }))} sx={{ width: '100%' }}>
    {snackbar.message}
  </Alert>
</Snackbar>
```

---

## Module-by-Module Column Reference

### Risk Listing

| Column  | Key          | Cell Pattern                                   |
| ------- | ------------ | ---------------------------------------------- |
| Risk #  | `riskNumber` | Number cell (primary, `ri-error-warning-line`) |
| Risk    | `risk`       | Title cell (EN + AR)                           |
| Scope   | `scope`      | Location + Department with icons               |
| Hazard  | `hazard`     | Hazard icon/image or text                      |
| Owner   | `owner`      | User/Department with icon                      |
| Status  | `status`     | Inline Select (editable)                       |
| Created | `created`    | Date + user with icons                         |
| Actions | `action`     | View, Edit, Delete                             |

### Hazard Listing

| Column       | Key            | Cell Pattern                                   |
| ------------ | -------------- | ---------------------------------------------- |
| Hazard #     | `hazardNumber` | Number cell (warning, `ri-alert-line`)         |
| Hazard       | `hazard`       | Type EN + AR + description                     |
| Task / Scope | `taskScope`    | Task EN + AR + location                        |
| Consequence  | `consequence`  | Potential consequence text                     |
| Source       | `source`       | Chip (outlined)                                |
| Linked Risk  | `linkedRisk`   | Risk number + EN + AR title, or inline link UI |
| Status       | `status`       | Tonal chip                                     |
| Reported     | `reported`     | Date + reporter name                           |
| Actions      | `actions`      | View, Edit, Delete                             |

### Controls Listing

| Column       | Key             | Cell Pattern                                  |
| ------------ | --------------- | --------------------------------------------- |
| Control #    | `controlNumber` | Number cell (success, `ri-shield-check-line`) |
| Control      | `control`       | Description EN + AR                           |
| Linked Risk  | `linkedRisk`    | Risk number + EN + AR title, or link button   |
| Type         | `type`          | Tonal chip + Arabic name                      |
| Responsible  | `responsible`   | Avatar + name + department                    |
| Due Date     | `dueDate`       | Date with calendar icon                       |
| Verification | `verification`  | Tonal chip with icon                          |
| Actions      | `actions`       | View Risk, Edit, Delete                       |

### JSA Listing

| Column  | Key         | Cell Pattern                                 |
| ------- | ----------- | -------------------------------------------- |
| JSA #   | `jsaNumber` | Number cell (primary, `ri-file-list-3-line`) |
| Task    | `task`      | Task name EN + AR                            |
| Scope   | `scope`     | Location + Department with icons             |
| Status  | `status`    | JSAStatusChip component                      |
| Steps   | `steps`     | Count chip with `ri-list-ordered` icon       |
| Expiry  | `expiry`    | Date with `ri-calendar-event-line` icon      |
| Created | `created`   | Date + user with icons                       |
| Actions | `actions`   | View, Edit (Draft only), Delete (Draft only) |

---

## Anti-Patterns (FORBIDDEN)

```tsx
// ❌ Hardcoded pagination
Page: 1, PageSize: 10

// ❌ Inline pagination math
Page: page + 1
page - 1

// ❌ Non-URL filter state
const [filter, setFilter] = useState('open')  // not from URL

// ❌ Missing hydration guard
useEffect(() => { fetchData() }, [page])  // fires on SSR hydration

// ❌ Axios in UI for mutations
await axios.post('/api/risk', payload)  // use Server Actions

// ❌ Magic strings for cache tags
revalidateTag('risks')  // use CACHE_TAGS.risks

// ❌ Two-argument revalidateTag
revalidateTag(CACHE_TAGS.risks, 'no-store')  // invalid, causes crash
```

---

## Key Files Reference

| File                                                    | Purpose                                           |
| ------------------------------------------------------- | ------------------------------------------------- |
| `src/lib/pagination.ts`                                 | All pagination utilities — single source of truth |
| `src/server/cacheTags.ts`                               | All cache tag strings — no magic strings          |
| `src/server/fetchWithAuth.ts`                           | Authenticated server-side fetch wrapper           |
| `src/server/queries/*.ts`                               | SSR data queries with `next.tags`                 |
| `src/server/actions/*.ts`                               | Server Actions for all mutations                  |
| `src/services/riskLookupCache.ts`                       | Shared risk dropdown cache                        |
| `src/views/smss/module6/list/RiskTable.tsx`             | Gold reference table component                    |
| `src/views/smss/module6/list/RiskListTable.tsx`         | Gold reference container component                |
| `src/views/smss/module6/jsa/JSAListTable.tsx`           | JSA listing reference                             |
| `src/views/smss/module6/hazards/HazardListTable.tsx`    | Hazard listing reference                          |
| `src/views/smss/module6/controls/ControlsListTable.tsx` | Controls listing reference                        |
