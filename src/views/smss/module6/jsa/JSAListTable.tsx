'use client'

import { useState, useEffect, useCallback, useRef, useMemo } from 'react'

import { useRouter, useParams, useSearchParams } from 'next/navigation'

import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tooltip,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  TablePagination,
  CircularProgress,
  Alert,
  Snackbar,
  Card,
  InputAdornment,
  Chip,
  Divider,
  Autocomplete
} from '@mui/material'

import { getDepartmentsCached, getSitesCached } from '@/services/sharedCacheUtils'
import { getJSAPaged } from '@/services/jsaService'
import type { JSAResponse, JSAPagedParams } from '@/services/jsaService'
import type { JSAPagedResponse } from '@/server/queries/jsaQueries'
import type { Department } from '@/server/queries/lookupQueries'
import type { Site } from '@/services/sitesService'
import { deleteJSAAction } from '@/server/actions/jsaActions'
import { JSATaskStatus } from '@/types/risk/enums'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import { useDictionary } from '@/contexts/DictionaryContext'
import JSAForm from './JSAForm'
import JSAStatusChip from './components/JSAStatusChip'
import DeleteConfirmDialog from '@/components/dialogs/DeleteConfirmDialog'
import { toUiPage, toUrlPage, parsePage, parsePageSize, DEFAULT_PAGE_SIZE } from '@/lib/pagination'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import ExportButton from '@/components/shared/ExportButton'
import { jsaExportColumns } from '@/utils/exportColumns'

// ─── Shared field height helper ───────────────────────────────────────────────
const INPUT_HEIGHT = 40

const makeFieldSx = (active: boolean) => ({
  '& .MuiOutlinedInput-root': {
    height: INPUT_HEIGHT,
    overflow: 'hidden',
    borderRadius: '10px',
    transition: 'box-shadow 0.2s, border-color 0.2s',
    bgcolor: active ? 'primary.lighter' : 'transparent',
    '& fieldset': { borderColor: active ? 'primary.light' : 'divider', borderWidth: active ? '2px' : '1.5px' },
    '&:hover fieldset': { borderColor: 'primary.light' },
    '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' },
    '&.Mui-focused': { boxShadow: '0 0 0 3px rgba(var(--mui-palette-primary-mainChannel) / 0.10)' }
  },
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem', py: 0 },
  '& .MuiAutocomplete-endAdornment': { top: '50%', transform: 'translateY(-50%)' }
})

// ─── Constants ───────────────────────────────────────────────────────────────
// Status options are built from dictionary inside the component

// ─── Sub-components ───────────────────────────────────────────────────────────

const EmptyState = ({
  hasFilters,
  onCreateClick,
  t
}: {
  hasFilters: boolean
  onCreateClick: () => void
  t: ReturnType<typeof useRiskTranslations>
}) => (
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
      <i className='ri-file-list-3-line' style={{ fontSize: 32, opacity: 0.4 }} />
    </Box>
    <Typography variant='h6' fontWeight={600} color='text.secondary' sx={{ mb: 1 }}>
      {hasFilters ? t?.common?.noResults : t?.jsa?.empty?.title}
    </Typography>
    <Typography variant='body2' color='text.disabled' sx={{ mb: 3, maxWidth: 340, mx: 'auto' }}>
      {hasFilters ? t?.common?.noResultsHint : t?.jsa?.empty?.message}
    </Typography>
    {!hasFilters && (
      <Button variant='contained' startIcon={<i className='ri-add-line' />} onClick={onCreateClick}>
        {t?.jsa?.createJsa}
      </Button>
    )}
  </Card>
)

/** Loading skeleton rows */
const LoadingState = () => (
  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 10 }}>
    <CircularProgress size={36} />
  </Box>
)

type JSAListTableProps = {
  initialData?: JSAPagedResponse
  departments?: Department[]
  sites?: Site[]
}

const JSAListTable = ({
  initialData,
  departments: ssrDepartments = [],
  sites: ssrSites = []
}: JSAListTableProps = {}) => {
  const router = useRouter()
  const { lang: locale } = useParams()
  const isAr = locale === 'ar'
  const searchParams = useSearchParams()
  const t = useRiskTranslations()
  const j = t?.jsa
  const dictionary = useDictionary()

  // CSR fallback — fetch on mount if SSR props are empty
  const [departments, setDepartments] = useState<Department[]>(ssrDepartments)
  const [sites, setSites] = useState<Site[]>(ssrSites)

  useEffect(() => {
    if (ssrDepartments.length > 0) setDepartments(ssrDepartments)
    if (ssrSites.length > 0) setSites(ssrSites)

    if (ssrDepartments.length === 0) {
      getDepartmentsCached().then(d => {
        if (d.length > 0) setDepartments(d)
      })
    }

    if (ssrSites.length === 0) {
      getSitesCached().then(s => {
        if (s.length > 0) setSites(s)
      })
    }
  }, [ssrDepartments, ssrSites])

  // Lookup maps for locale-aware name resolution
  const deptMap = useMemo(() => new Map(departments.map(d => [d.id, d])), [departments])
  const siteMap = useMemo(() => new Map(sites.map(s => [s.id, s])), [sites])

  const resolveSite = (id: string | null | undefined, fallback: string | null | undefined) => {
    if (id) {
      const s = siteMap.get(id)

      if (s) return isAr ? s.nameAr || s.name : s.name
    }

    
return fallback ?? null
  }

  const resolveDept = (id: string | null | undefined, fallback: string | null | undefined) => {
    if (id) {
      const d = deptMap.get(id)

      if (d) return isAr ? (d as any).nameAr || d.name : d.name
    }

    
return fallback ?? null
  }

  // ── State ──
  const [items, setItems] = useState<JSAResponse[]>(initialData?.items ?? [])
  const [totalCount, setTotalCount] = useState(initialData?.totalCount ?? 0)
  const [page, setPage] = useState(() => toUiPage(parsePage(Object.fromEntries(searchParams))))
  const [pageSize, setPageSize] = useState(() => parsePageSize(Object.fromEntries(searchParams)))
  const [loading, setLoading] = useState(!initialData)
  const [search, setSearch] = useState(() => searchParams.get('SearchTerm') || '')

  const [statusFilter, setStatusFilter] = useState<number | ''>(() => {
    const s = searchParams.get('status')

    
return s !== null && s !== '' ? Number(s) : ''
  })

  // Options for Autocomplete component
  const STATUS_OPTIONS = [
    { value: '', label: j?.statusFilter?.all ?? 'All Statuses', description: 'Show all JSA statuses' },
    { value: 0, label: j?.statusFilter?.draft ?? 'Draft', description: 'Draft JSAs requiring completion' },
    { value: 1, label: j?.statusFilter?.approved ?? 'Approved', description: 'Approved JSAs ready for use' },
    { value: 2, label: j?.statusFilter?.expired ?? 'Expired', description: 'Expired JSAs needing review' }
  ]

  const selectedStatus = STATUS_OPTIONS.find(o => String(o.value) === String(statusFilter)) ?? STATUS_OPTIONS[0]

  const [editTarget, setEditTarget] = useState<JSAResponse | null>(null)
  const [createOpen, setCreateOpen] = useState(false)

  // Delete confirm state
  const [deleteTarget, setDeleteTarget] = useState<JSAResponse | null>(null)
  const [deleting, setDeleting] = useState(false)

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  // ── Data fetching ──
  // hasHydratedRef: useRef so the guard never triggers a re-render.
  // Cleared after the first skip so all subsequent dependency changes trigger fetchData.
  const hasHydratedRef = useRef(initialData !== undefined)
  const prevInitialDataRef = useRef(initialData)

  // When the server re-renders with new initialData (e.g. after a locale switch),
  // sync it directly into state so the table updates without a client fetch.
  useEffect(() => {
    if (initialData && initialData !== prevInitialDataRef.current) {
      prevInitialDataRef.current = initialData
      setItems(initialData.items ?? [])
      setTotalCount(initialData.totalCount ?? 0)
      hasHydratedRef.current = false
    }
  }, [initialData])

  const fetchData = useCallback(async () => {
    setLoading(true)

    try {
      const params: JSAPagedParams = {
        Page: toUrlPage(page),
        PageSize: pageSize,
        SearchTerm: search || undefined,
        status: statusFilter !== '' ? String(statusFilter) : undefined
      }

      const res = await getJSAPaged(params)

      setItems(res.items || [])
      setTotalCount(res.totalCount || 0)
    } catch {
      setSnackbar({ open: true, message: j?.snackbar?.loadFailed ?? '...', severity: 'error' })
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, search, statusFilter])

  useEffect(() => {
    if (hasHydratedRef.current) {
      hasHydratedRef.current = false
      
return
    }

    fetchData()
  }, [page, pageSize, search, statusFilter])

  // ── URL sync (state → URL only) ──
  useEffect(() => {
    if (hasHydratedRef.current) return
    const params = new URLSearchParams()

    if (search) params.set('SearchTerm', search)
    if (statusFilter !== '') params.set('status', String(statusFilter))
    if (page > 0) params.set('page', String(toUrlPage(page)))
    if (pageSize !== DEFAULT_PAGE_SIZE) params.set('pageSize', String(pageSize))
    router.replace(`?${params.toString()}`, { scroll: false })
  }, [search, statusFilter, page, pageSize])

  // ── Delete (replaces window.confirm) ──
  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setDeleting(true)

    try {
      const result = await deleteJSAAction(deleteTarget.id)

      if (!result.success) throw new Error(result.error)
      setSnackbar({ open: true, message: j?.snackbar?.deleted ?? '...', severity: 'success' })
      setDeleteTarget(null)
      fetchData()
    } catch {
      setSnackbar({ open: true, message: j?.snackbar?.deleteFailed ?? '...', severity: 'error' })
    } finally {
      setDeleting(false)
    }
  }

  const navigateTo = (id: string) => router.push(`/${locale}/risk-management/job-risk-analysis/${id}`)
  const hasFilters = !!search || statusFilter !== ''

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* ── Page Header ── */}
      <Box
        sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}
      >
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 0.5 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '10px',
                bgcolor: 'primary.lighter',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <i className='ri-file-list-3-line' style={{ fontSize: 18, color: 'var(--mui-palette-primary-main)' }} />
            </Box>
            <Typography variant='h5' fontWeight={700}>
              {j?.title}
            </Typography>
          </Box>
          <Typography variant='body2' color='text.secondary' sx={{ ml: 6.25 }}>
            {j?.subtitle}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
          <ExportButton
            fetcher={() => getJSAPaged({ Page: 1, PageSize: 10000 }).then(r => r.items || [])}
            columns={jsaExportColumns}
            filename='jsa'
            sheetName='JSA'
            title='Job Safety Analysis Report'
            rtl={isAr}
            permission={PERMISSIONS.EXPORT.ANY}
          />
          <PermissionGate permission={PERMISSIONS.JSA.CREATE}>
            <Button
              variant='contained'
              startIcon={<i className='ri-add-line' />}
              onClick={() => setCreateOpen(true)}
              sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 40, px: 2.5 }}
            >
              {j?.createJsa}
            </Button>
          </PermissionGate>
        </Box>
      </Box>

      {/* ── Filter Panel ── */}
      <Box
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: '14px',
          bgcolor: 'background.paper',
          overflow: 'hidden'
        }}
      >
        {/* Filter header */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 2.5,
            py: 1.25,
            borderBottom: '1px solid',
            borderColor: 'divider',
            bgcolor: 'action.hover'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <i className='ri-filter-3-line' style={{ fontSize: 15, opacity: 0.6 }} />
            <Typography
              variant='caption'
              fontWeight={700}
              color='text.secondary'
              sx={{ textTransform: 'uppercase', letterSpacing: 0.6 }}
            >
              {(t?.table?.filter as any)?.label ?? 'Filters'}
            </Typography>
            {(!!search || statusFilter !== '') && (
              <Chip
                label={(!!search ? 1 : 0) + (statusFilter !== '' ? 1 : 0)}
                size='small'
                color='primary'
                sx={{ height: 18, fontSize: '0.7rem', fontWeight: 700, '& .MuiChip-label': { px: 0.75 } }}
              />
            )}
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {!loading && (
              <Typography variant='caption' color='text.disabled' sx={{ whiteSpace: 'nowrap' }}>
                {totalCount}{' '}
                {totalCount !== 1 ? (t?.common?.resultsPlural ?? 'results') : (t?.common?.results ?? 'result')}
              </Typography>
            )}
            {(!!search || statusFilter !== '') && (
              <Button
                size='small'
                variant='text'
                onClick={() => {
                  setSearch('')
                  setStatusFilter('')
                  setPage(0)
                }}
                sx={{
                  fontSize: '0.75rem',
                  color: 'error.main',
                  py: 0.25,
                  px: 1,
                  minWidth: 0,
                  borderRadius: '6px',
                  '&:hover': { bgcolor: 'error.lighter' }
                }}
              >
                {(t?.table?.filter as any)?.clearAll ?? 'Clear all'}
              </Button>
            )}
            <Tooltip title={t?.common?.refresh ?? 'Refresh'}>
              <IconButton
                onClick={fetchData}
                size='small'
                sx={{
                  color: 'text.secondary',
                  borderRadius: '8px',
                  width: 28,
                  height: 28,
                  '&:hover': { bgcolor: 'action.selected', color: 'primary.main' }
                }}
              >
                <i className='ri-refresh-line' style={{ fontSize: 15 }} />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        {/* Filter fields */}
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-end', flexWrap: 'wrap', px: 2.5, py: 2 }}>
          {/* Search */}
          <Box sx={{ flex: 1, minWidth: 220 }}>
            <Typography
              variant='caption'
              fontWeight={600}
              color='text.secondary'
              sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
            >
              {(t?.table?.filter as any)?.searchLabel ?? 'Search'}
            </Typography>
            <TextField
              size='small'
              fullWidth
              placeholder={j?.searchPlaceholder ?? 'Search JSAs…'}
              value={search}
              onChange={e => {
                setSearch(e.target.value)
                setPage(0)
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start'>
                    <i className='ri-search-line' style={{ fontSize: 15, opacity: 0.45 }} />
                  </InputAdornment>
                ),
                endAdornment: search ? (
                  <InputAdornment position='end'>
                    <IconButton
                      size='small'
                      onClick={() => {
                        setSearch('')
                        setPage(0)
                      }}
                      edge='end'
                      sx={{ p: 0.25 }}
                    >
                      <i className='ri-close-line' style={{ fontSize: 14 }} />
                    </IconButton>
                  </InputAdornment>
                ) : undefined
              }}
              sx={makeFieldSx(!!search)}
            />
          </Box>

          {/* Status */}
          <Box sx={{ minWidth: 165 }}>
            <Typography
              variant='caption'
              fontWeight={600}
              color='text.secondary'
              sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
            >
              {t?.table?.columns?.status ?? 'Status'}
            </Typography>
            <Autocomplete
              size='small'
              options={STATUS_OPTIONS}
              getOptionLabel={o => o.label}
              isOptionEqualToValue={(o, v) => o.value === v.value}
              value={selectedStatus}
              onChange={(_, v) => {
                setStatusFilter(v?.value as number | '')
                setPage(0)
              }}
              disableClearable
              renderOption={(props, o) => {
                const { key, ...r } = props

                
return (
                  <Box
                    key={key}
                    component='li'
                    {...r}
                    sx={{ flexDirection: 'column', alignItems: 'flex-start !important', py: '6px !important' }}
                  >
                    <Typography variant='body2' fontWeight={500}>
                      {o.label}
                    </Typography>
                  </Box>
                )
              }}
              renderInput={params => (
                <TextField
                  {...params}
                  placeholder={j?.statusFilter?.all ?? 'All Statuses'}
                  sx={makeFieldSx(statusFilter !== '')}
                />
              )}
            />
          </Box>
        </Box>

        {/* Active filter chips */}
        {(!!search || statusFilter !== '') && (
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', px: 2.5, pb: 1.5, pt: 0 }}>
            {search && (
              <Chip
                size='small'
                label={`${(t?.table?.filter as any)?.searchLabel ?? 'Search'}: "${search}"`}
                onDelete={() => {
                  setSearch('')
                  setPage(0)
                }}
                color='primary'
                variant='outlined'
                sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
              />
            )}
            {statusFilter !== '' && (
              <Chip
                size='small'
                label={`${t?.table?.columns?.status ?? 'Status'}: ${STATUS_OPTIONS.find(o => String(o.value) === String(statusFilter))?.label}`}
                onDelete={() => {
                  setStatusFilter('')
                  setPage(0)
                }}
                color='primary'
                variant='outlined'
                sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
              />
            )}
          </Box>
        )}
      </Box>

      {/* ── Table / Empty / Loading ── */}
      {loading ? (
        <LoadingState />
      ) : items.length === 0 ? (
        <EmptyState hasFilters={hasFilters} t={t} onCreateClick={() => setCreateOpen(true)} />
      ) : (
        <Card
          elevation={0}
          sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden', borderRadius: '14px' }}
        >
          <TableContainer
            component={Paper}
            elevation={0}
            sx={{
              overflowX: 'auto',
              '&::-webkit-scrollbar': { height: 6 },
              '&::-webkit-scrollbar-track': { bgcolor: 'transparent' },
              '&::-webkit-scrollbar-thumb': {
                bgcolor: 'divider',
                borderRadius: 3,
                transition: 'background-color 0.2s'
              },
              '&:hover::-webkit-scrollbar-thumb': { bgcolor: 'text.disabled' },
              scrollbarWidth: 'thin',
              scrollbarColor: 'var(--mui-palette-divider) transparent'
            }}
          >
            <Table sx={{ tableLayout: 'auto', minWidth: 1050 }}>
              <TableHead>
                <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
                  {[
                    j?.columns?.jsaNumber,
                    j?.columns?.task,
                    j?.columns?.scope,
                    j?.columns?.status,
                    j?.columns?.steps,
                    j?.columns?.expiry,
                    j?.columns?.created
                  ].map((col, index) => (
                    <TableCell
                      key={col}
                      sx={{
                        fontWeight: 700,
                        fontSize: '0.72rem',
                        textTransform: 'uppercase',
                        letterSpacing: 0.7,
                        color: 'text.secondary',
                        py: 1.5,
                        px: 2,
                        whiteSpace: 'nowrap',
                        ...(index === 0 && {
                          position: 'sticky',
                          left: 0,
                          zIndex: 1,
                          bgcolor: 'customColors.tableHeaderBg',
                          borderRight: '1px solid',
                          borderColor: 'divider'
                        })
                      }}
                    >
                      {col}
                    </TableCell>
                  ))}
                  <TableCell
                    align='center'
                    sx={{
                      fontWeight: 700,
                      fontSize: '0.72rem',
                      textTransform: 'uppercase',
                      letterSpacing: 0.7,
                      color: 'text.secondary',
                      py: 1.5,
                      px: 2,
                      whiteSpace: 'nowrap',
                      width: 120,
                      position: 'sticky',
                      right: 0,
                      zIndex: 1,
                      bgcolor: 'customColors.tableHeaderBg',
                      borderLeft: '1px solid',
                      borderColor: 'divider'
                    }}
                  >
                    {j?.columns?.actions}
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {items.map(jsa => (
                  <TableRow
                    key={jsa.id}
                    hover
                    onClick={() => navigateTo(jsa.id)}
                    sx={{
                      cursor: 'pointer',
                      '&:last-child td': { border: 0 },
                      transition: 'background-color 0.15s'
                    }}
                  >
                    {/* JSA Number */}
                    <TableCell
                      sx={{
                        py: 2,
                        px: 2,
                        minWidth: 130,
                        verticalAlign: 'top',
                        position: 'sticky',
                        left: 0,
                        zIndex: 1,
                        bgcolor: 'background.paper',
                        borderRight: '1px solid',
                        borderColor: 'divider'
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                        <i
                          className='ri-file-list-3-line'
                          style={{ fontSize: 14, color: 'var(--mui-palette-primary-main)', opacity: 0.8 }}
                        />
                        <Typography
                          variant='caption'
                          color='primary.main'
                          fontWeight={700}
                          sx={{ fontFamily: 'monospace' }}
                        >
                          {jsa.jsaNumber}
                        </Typography>
                      </Box>
                    </TableCell>

                    {/* Task */}
                    <TableCell sx={{ py: 2, px: 2, minWidth: 280, verticalAlign: 'top' }}>
                      <Typography
                        variant='body2'
                        fontWeight={600}
                        sx={{ whiteSpace: 'normal', wordBreak: 'break-word' }}
                      >
                        {isAr && jsa.taskNameAr ? jsa.taskNameAr : jsa.taskName}
                      </Typography>
                      {!isAr && jsa.taskNameAr && (
                        <Typography
                          variant='caption'
                          color='text.secondary'
                          dir='rtl'
                          display='block'
                          sx={{ whiteSpace: 'normal', wordBreak: 'break-word', mt: 0.25 }}
                        >
                          {jsa.taskNameAr}
                        </Typography>
                      )}
                    </TableCell>

                    {/* Scope: location + department merged */}
                    <TableCell sx={{ py: 2, px: 2, minWidth: 180, verticalAlign: 'top' }}>
                      {(jsa.locationId || jsa.locationName) && (
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75, mb: 0.5 }}>
                          <i className='ri-map-pin-line' style={{ fontSize: 13, opacity: 0.5, marginTop: 2 }} />
                          <Typography
                            variant='body2'
                            color='text.secondary'
                            sx={{ whiteSpace: 'normal', wordBreak: 'break-word' }}
                          >
                            {resolveSite(jsa.locationId, jsa.locationName)}
                          </Typography>
                        </Box>
                      )}
                      {(jsa.departmentId || jsa.departmentName) && (
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75 }}>
                          <i className='ri-building-line' style={{ fontSize: 13, opacity: 0.5, marginTop: 2 }} />
                          <Typography
                            variant='body2'
                            color='text.secondary'
                            sx={{ whiteSpace: 'normal', wordBreak: 'break-word' }}
                          >
                            {resolveDept(jsa.departmentId, jsa.departmentName)}
                          </Typography>
                        </Box>
                      )}
                      {!jsa.locationId && !jsa.locationName && !jsa.departmentId && !jsa.departmentName && (
                        <Typography variant='body2' color='text.disabled'>
                          —
                        </Typography>
                      )}
                    </TableCell>

                    {/* Status */}
                    <TableCell sx={{ py: 2, px: 2, minWidth: 120, verticalAlign: 'top' }}>
                      <JSAStatusChip status={jsa.status as JSATaskStatus} />
                    </TableCell>

                    {/* Steps count */}
                    <TableCell sx={{ py: 2, px: 2, minWidth: 100, verticalAlign: 'top' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                        <i className='ri-list-ordered' style={{ fontSize: 14, opacity: 0.5 }} />
                        <Chip
                          label={jsa.steps?.length ?? 0}
                          size='small'
                          variant='tonal'
                          color='primary'
                          sx={{ fontWeight: 600, minWidth: 32 }}
                        />
                      </Box>
                    </TableCell>

                    {/* Expiry date */}
                    <TableCell sx={{ py: 2, px: 2, minWidth: 130, verticalAlign: 'top' }}>
                      {jsa.expiryDate ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                          <i className='ri-calendar-event-line' style={{ fontSize: 13, opacity: 0.5 }} />
                          <Typography variant='body2'>{new Date(jsa.expiryDate).toLocaleDateString()}</Typography>
                        </Box>
                      ) : (
                        <Typography variant='body2' color='text.disabled'>
                          —
                        </Typography>
                      )}
                    </TableCell>

                    {/* Created */}
                    <TableCell sx={{ py: 2, px: 2, minWidth: 160, verticalAlign: 'top' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.25 }}>
                        <i className='ri-calendar-line' style={{ fontSize: 13, opacity: 0.5 }} />
                        <Typography variant='body2'>{new Date(jsa.createdAt).toLocaleDateString()}</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75 }}>
                        <i className='ri-user-line' style={{ fontSize: 13, opacity: 0.5, marginTop: 2 }} />
                        <Typography
                          variant='caption'
                          color='text.disabled'
                          sx={{ whiteSpace: 'normal', wordBreak: 'break-word' }}
                        >
                          {jsa.createdByName}
                        </Typography>
                      </Box>
                    </TableCell>

                    {/* Actions — stop propagation so row click doesn't fire */}
                    <TableCell
                      align='center'
                      sx={{
                        py: 2,
                        px: 1,
                        width: 120,
                        verticalAlign: 'top',
                        position: 'sticky',
                        right: 0,
                        zIndex: 1,
                        bgcolor: 'background.paper',
                        borderLeft: '1px solid',
                        borderColor: 'divider'
                      }}
                      onClick={e => e.stopPropagation()}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                        <PermissionGate permission={PERMISSIONS.JSA.VIEW}>
                          <Tooltip title={j?.tooltips?.viewDetails} arrow>
                            <IconButton size='small' onClick={() => navigateTo(jsa.id)} sx={{ color: 'primary.main' }}>
                              <i className='ri-eye-line' style={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                        </PermissionGate>
                        {jsa.status === JSATaskStatus.Draft && (
                          <PermissionGate permission={PERMISSIONS.JSA.EDIT}>
                            <Tooltip title={j?.tooltips?.edit} arrow>
                              <IconButton size='small' onClick={() => setEditTarget(jsa)} sx={{ color: 'warning.main' }}>
                                <i className='ri-edit-line' style={{ fontSize: 16 }} />
                              </IconButton>
                            </Tooltip>
                          </PermissionGate>
                        )}
                        {jsa.status === JSATaskStatus.Draft && (
                          <PermissionGate permission={PERMISSIONS.JSA.DELETE}>
                            <Tooltip title={j?.tooltips?.delete} arrow>
                              <IconButton size='small' onClick={() => setDeleteTarget(jsa)} sx={{ color: 'error.main' }}>
                                <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                              </IconButton>
                            </Tooltip>
                          </PermissionGate>
                        )}
                      </Box>
                    </TableCell>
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
      )}

      {/* ── Create Modal (wizard) ── */}
      <JSAForm
        open={createOpen}
        useWizard
        ssrDepartments={departments}
        ssrSites={sites}
        onSuccess={created => {
          setCreateOpen(false)
          setSnackbar({ open: true, message: j?.snackbar?.created ?? '...', severity: 'success' })
          fetchData()
        }}
        onCancel={() => setCreateOpen(false)}
      />

      {/* ── Edit Modal (wizard) ── */}
      {editTarget && (
        <JSAForm
          open={!!editTarget}
          useWizard
          editJSA={editTarget}
          ssrDepartments={departments}
          ssrSites={sites}
          onSuccess={updated => {
            setEditTarget(null)
            setSnackbar({ open: true, message: j?.snackbar?.updated ?? '...', severity: 'success' })
            setItems(prev => prev.map(item => (item.id === updated.id ? updated : item)))
          }}
          onCancel={() => setEditTarget(null)}
        />
      )}

      {/* ── Delete Confirm Dialog (replaces window.confirm) ── */}
      <DeleteConfirmDialog
        open={!!deleteTarget}
        itemName={deleteTarget?.jsaNumber || ''}
        deleting={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />

      {/* ── Snackbar ── */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={snackbar.severity}
          variant='filled'
          onClose={() => setSnackbar(s => ({ ...s, open: false }))}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default JSAListTable
