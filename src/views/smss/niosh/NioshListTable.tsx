'use client'

/**
 * NioshListTable.tsx
 *
 * Orchestration container for the NIOSH Lifting Analysis module.
 * Owns all state: data, pagination, filters, loading, dialogs.
 * Delegates rendering to:
 *   - NioshFilters   (filter bar)
 *   - NioshTable     (table rows + pagination)
 *   - AddNioshModal  (create form)
 *
 * Receives optional initialData from the Server Component page
 * to skip the first client-side fetch (hasHydratedRef pattern).
 *
 * Follows RiskListTable pattern exactly.
 */

import { useEffect, useRef, useState } from 'react'

import { useParams, useSearchParams, useRouter } from 'next/navigation'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Card from '@mui/material/Card'
import Alert from '@mui/material/Alert'
import Snackbar from '@mui/material/Snackbar'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogActions from '@mui/material/DialogActions'

import { useDictionary } from '@/contexts/DictionaryContext'
import NioshFilters from './NioshFilters'
import NioshTable from './NioshTable'
import AddNioshModal from './AddNioshModal'
import ViewNioshModal from './ViewNioshModal'
import { getNioshAnalyses } from '@/services/nioshService'
import { deleteNioshAction } from '@/server/actions/nioshActions'
import type { NioshListItemDTO, NioshListResponse, NioshParams } from '@/services/nioshService'
import type { Department } from '@/server/queries/lookupQueries'
import type { User } from '@/services/usersService'
import type { Site } from '@/services/sitesService'
import { toUiPage, toUrlPage, parsePage, parsePageSize, DEFAULT_PAGE_SIZE } from '@/lib/pagination'
import { getDepartmentsCached } from '@/services/sharedCacheUtils'
import ExportButton from '@/components/shared/ExportButton'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { nioshExportColumns } from '@/utils/exportColumns'

// ─── Empty state ──────────────────────────────────────────────────────────────

interface NioshDict {
  common?: {
    noResults?: string
    noResultsHint?: string
    cancel?: string
    delete?: string
    deleting?: string
  }
  table?: {
    noAnalyses?: string
    noAnalysesHint?: string
    addNew?: string
    title?: string
    subtitle?: string
    delete?: { title?: string; message?: string; success?: string; failed?: string }
    snackbar?: { created?: string }
  }
}

const EmptyState = ({
  hasFilters,
  onCreateClick,
  t
}: {
  hasFilters: boolean
  t: NioshDict | undefined
  onCreateClick: () => void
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
      <i className='ri-bar-chart-line' style={{ fontSize: 32, opacity: 0.4 }} />
    </Box>
    <Typography variant='h6' fontWeight={600} color='text.secondary' sx={{ mb: 1 }}>
      {hasFilters ? (t?.common?.noResults ?? 'No results found') : (t?.table?.noAnalyses ?? 'No analyses yet')}
    </Typography>
    <Typography variant='body2' color='text.disabled' sx={{ mb: 3, maxWidth: 340, mx: 'auto' }}>
      {hasFilters
        ? (t?.common?.noResultsHint ?? 'Try adjusting your filters')
        : (t?.table?.noAnalysesHint ?? 'Create your first NIOSH lifting analysis')}
    </Typography>
    {!hasFilters && (
      <PermissionGate permission={PERMISSIONS.NIOSH.CREATE}>
        <Button variant='contained' startIcon={<i className='ri-add-line' />} onClick={onCreateClick}>
          {t?.table?.addNew ?? 'New Analysis'}
        </Button>
      </PermissionGate>
    )}
  </Card>
)

const LoadingState = () => (
  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 10 }}>
    <CircularProgress size={36} />
  </Box>
)

// ─── Props ────────────────────────────────────────────────────────────────────

type NioshListTableProps = {
  initialData?: NioshListResponse
  departments?: Department[]
  users?: User[]
  sites?: Site[]
}

// ─── Container ────────────────────────────────────────────────────────────────

const NioshListTable = ({
  initialData,
  departments: ssrDepartments = [],
  users: ssrUsers = [],
  sites: ssrSites = []
}: NioshListTableProps = {}) => {
  const { lang } = useParams()
  const dict = useDictionary()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const t = (dict as any)?.niosh as NioshDict | undefined
  const router = useRouter()
  const searchParams = useSearchParams()

  // ── Hydration guard — prevents SSR/client ID mismatch in MUI Autocomplete ──
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  // ── Data state ──
  const [data, setData] = useState<NioshListItemDTO[]>(initialData?.items ?? [])
  const [totalRows, setTotalRows] = useState(initialData?.totalCount ?? 0)
  const [loading, setLoading] = useState(false)

  // ── Pagination + filter state ──
  const [page, setPage] = useState(() => toUiPage(parsePage(Object.fromEntries(searchParams))))
  const [pageSize, setPageSize] = useState(() => parsePageSize(Object.fromEntries(searchParams)))
  const [globalFilter, setGlobalFilter] = useState(() => searchParams.get('SearchTerm') || '')

  const [filters, setFilters] = useState(() => ({
    riskStatus: searchParams.get('riskStatus') || '',
    departmentId: searchParams.get('departmentId') || ''
  }))

  // ── Lookup data — SSR-fetched, with client-side fallback ──
  const [departments, setDepartments] = useState<Department[]>(ssrDepartments)
  const [users] = useState<User[]>(ssrUsers)
  const [sites] = useState<Site[]>(ssrSites)

  useEffect(() => {
    if (ssrDepartments.length > 0) {
      setDepartments(ssrDepartments)
    } else {
      getDepartmentsCached().then(clientDepts => {
        if (clientDepts.length > 0) setDepartments(clientDepts)
      })
    }
  }, [ssrDepartments])

  // ── Modal + dialog state ──
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [viewAnalysisId, setViewAnalysisId] = useState<string | null>(null)

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean
    analysis: NioshListItemDTO | null
    deleting: boolean
  }>({ open: false, analysis: null, deleting: false })

  const [deleteLoadingId, setDeleteLoadingId] = useState<string | null>(null)

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const showSnackbar = (message: string, severity: 'success' | 'error') =>
    setSnackbar({ open: true, message, severity })

  // ── Core fetch function — plain async, reads state via refs to avoid stale closure ──
  // Uses refs so the function identity never changes and never causes effect re-runs.
  const pageRef = useRef(page)
  const pageSizeRef = useRef(pageSize)
  const globalFilterRef = useRef(globalFilter)
  const filtersRef = useRef(filters)

  // Keep refs in sync with state on every render
  pageRef.current = page
  pageSizeRef.current = pageSize
  globalFilterRef.current = globalFilter
  filtersRef.current = filters

  const fetchAnalyses = async () => {
    setLoading(true)

    try {
      const params: NioshParams = {
        pageNumber: toUrlPage(pageRef.current),
        pageSize: pageSizeRef.current,
        SearchTerm: globalFilterRef.current || undefined,
        ...(filtersRef.current.riskStatus !== '' && { riskStatus: String(parseInt(filtersRef.current.riskStatus, 10) + 1) }),
        ...(filtersRef.current.departmentId !== '' && { departmentId: filtersRef.current.departmentId })
      }

      const response: NioshListResponse = await getNioshAnalyses(params)

      setData(response.items ?? [])
      setTotalRows(response.totalCount ?? 0)
    } catch {
      setData([])
      setTotalRows(0)
    } finally {
      setLoading(false)
    }
  }

  // ── hasHydratedRef: skip first fetch when SSR data was provided ──
  const hasHydratedRef = useRef(initialData !== undefined)
  const prevInitialDataRef = useRef(initialData)

  // Sync when server re-renders with new initialData (e.g. locale switch)
  useEffect(() => {
    if (initialData && initialData !== prevInitialDataRef.current) {
      prevInitialDataRef.current = initialData
      setData(initialData.items ?? [])
      setTotalRows(initialData.totalCount ?? 0)
      hasHydratedRef.current = false
    }
  }, [initialData])

  // Re-fetch when pagination or filters change.
  // fetchAnalyses is a stable plain function (not useCallback) — it reads
  // current values via refs, so it never goes stale and never causes
  // this effect to re-run unexpectedly.
  useEffect(() => {
    if (hasHydratedRef.current) {
      // Skip the very first run when SSR data was provided.
      hasHydratedRef.current = false
      
return
    }

    fetchAnalyses()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pageSize, filters, globalFilter])

  // ── URL sync (state → URL only) ──
  useEffect(() => {
    const params = new URLSearchParams()

    if (globalFilter) params.set('SearchTerm', globalFilter)
    if (filters.riskStatus) params.set('riskStatus', filters.riskStatus)
    if (filters.departmentId) params.set('departmentId', filters.departmentId)
    if (page > 0) params.set('page', String(toUrlPage(page)))
    if (pageSize !== DEFAULT_PAGE_SIZE) params.set('pageSize', String(pageSize))
    router.replace(`?${params.toString()}`, { scroll: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [globalFilter, filters, page, pageSize])

  // ── Delete ──
  const handleDeleteConfirm = async () => {
    if (!deleteDialog.analysis) return
    setDeleteDialog(d => ({ ...d, deleting: true }))
    setDeleteLoadingId(String(deleteDialog.analysis.id))
    const result = await deleteNioshAction(String(deleteDialog.analysis.id))

    if (result.success) {
      showSnackbar(t?.table?.delete?.success ?? 'Analysis deleted successfully', 'success')
      fetchAnalyses()
    } else {
      showSnackbar(t?.table?.delete?.failed ?? 'Failed to delete analysis', 'error')
    }

    setDeleteLoadingId(null)
    setDeleteDialog({ open: false, analysis: null, deleting: false })
  }

  const hasFilters = !!globalFilter || !!filters.riskStatus || !!filters.departmentId

  // Don't render until client-side hydration is complete.
  // MUI Autocomplete generates different internal IDs on server vs client,
  // causing a hydration mismatch. Returning null here matches Login.tsx pattern.
  if (!isMounted) return null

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
              <i className='ri-bar-chart-line' style={{ fontSize: 18, color: 'var(--mui-palette-primary-main)' }} />
            </Box>
            <Typography variant='h5' fontWeight={700}>
              {t?.table?.title ?? 'NIOSH Lifting Analysis'}
            </Typography>
          </Box>
          <Typography variant='body2' color='text.secondary' sx={{ ml: 6.25 }}>
            {t?.table?.subtitle ?? 'Manage and review ergonomic lifting assessments'}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <ExportButton
            fetcher={async () => {
              const result = await getNioshAnalyses({ pageSize: 10000 })
              return result.items || []
            }}
            columns={nioshExportColumns}
            filename='niosh-analyses'
            sheetName='NIOSH'
            langValue={lang as string}
            permission={PERMISSIONS.EXPORT.ANY}
          />
          <PermissionGate permission={PERMISSIONS.NIOSH.CREATE}>
            <Button
              variant='contained'
              startIcon={<i className='ri-add-line' />}
              onClick={() => setAddModalOpen(true)}
              sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 40, px: 2.5 }}
            >
              {t?.table?.addNew ?? 'New Analysis'}
            </Button>
          </PermissionGate>
        </Box>
      </Box>

      {/* ── Filter bar ── */}
      <NioshFilters
        globalFilter={globalFilter}
        filters={filters}
        departments={departments}
        totalRows={totalRows}
        loading={loading}
        onGlobalFilterChange={v => {
          setGlobalFilter(v)
          setPage(0)
        }}
        onFiltersChange={f => {
          setFilters(f)
          setPage(0)
        }}
        onRefresh={fetchAnalyses}
      />

      {/* ── Table / Empty / Loading ── */}
      {loading ? (
        <LoadingState />
      ) : data.length === 0 ? (
        <EmptyState hasFilters={hasFilters} t={t} onCreateClick={() => setAddModalOpen(true)} />
      ) : (
        <NioshTable
          rows={data}
          totalRows={totalRows}
          page={page}
          pageSize={pageSize}
          deleteLoadingId={deleteLoadingId}
          onView={analysis => setViewAnalysisId(String(analysis.id))}
          onDelete={analysis => setDeleteDialog({ open: true, analysis, deleting: false })}
          onPageChange={setPage}
          onPageSizeChange={size => {
            setPageSize(size)
            setPage(0)
          }}
        />
      )}

      {/* ── Add Modal ── */}
      <AddNioshModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSuccess={() => {
          showSnackbar(t?.table?.snackbar?.created ?? 'Analysis saved successfully', 'success')
          fetchAnalyses()
        }}
        departments={departments}
        users={users}
        sites={sites}
      />

      {/* ── View Modal ── */}
      <ViewNioshModal
        open={viewAnalysisId !== null}
        analysisId={viewAnalysisId}
        onClose={() => setViewAnalysisId(null)}
        users={users}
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

      {/* ── Delete Confirmation Dialog ── */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => !deleteDialog.deleting && setDeleteDialog({ open: false, analysis: null, deleting: false })}
        maxWidth='xs'
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>{t?.table?.delete?.title ?? 'Delete Analysis'}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {(
              t?.table?.delete?.message ??
              'Are you sure you want to delete the analysis "{taskName}"? This action cannot be undone.'
            ).replace('{taskName}', deleteDialog.analysis?.taskName ?? '')}
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button
            variant='outlined'
            color='secondary'
            onClick={() => setDeleteDialog({ open: false, analysis: null, deleting: false })}
            disabled={deleteDialog.deleting}
          >
            {t?.common?.cancel ?? 'Cancel'}
          </Button>
          <PermissionGate permission={PERMISSIONS.NIOSH.DELETE}>
            <Button
              variant='contained'
              color='error'
              onClick={handleDeleteConfirm}
              disabled={deleteDialog.deleting}
              startIcon={
                deleteDialog.deleting ? (
                  <CircularProgress size={14} color='inherit' />
                ) : (
                  <i className='ri-delete-bin-line' />
                )
              }
            >
              {deleteDialog.deleting ? (t?.common?.deleting ?? 'Deleting...') : (t?.common?.delete ?? 'Delete')}
            </Button>
          </PermissionGate>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default NioshListTable
