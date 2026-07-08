'use client'

/**
 * RiskListTable — orchestration container.
 *
 * Owns all state: data, pagination, filters, loading, dialogs.
 * Delegates rendering to:
 *   - RiskTableFilters  (filter bar)
 *   - RiskTable         (table rows + pagination)
 *   - AddRiskModal      (create / edit form)
 *
 * Receives optional initialData from the Server Component page
 * to skip the first client-side fetch.
 *
 * Lookup data (departments, users, sites, activities) is fetched
 * client-side on mount using the same axios services used everywhere
 * else in the app — this avoids SSR auth issues with serverFetch.
 */

import { useEffect, useRef, useState } from 'react'

import { useSearchParams, useRouter } from 'next/navigation'

import {
  Box,
  Typography,
  Button,
  CircularProgress,
  Card,
  Alert,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions
} from '@mui/material'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { useLocale } from '@/app/[lang]/(modules)/risk-management/_context/LocaleContext'
import AddRiskModal from './AddRiskModal'
import RiskTableFilters from './RiskTableFilters'
import RiskTable from './RiskTable'
import { getRisks, getRiskById } from '@/services/riskService'
import type { RiskDataType, RiskListItemDTO, RiskParams, RiskResponse } from '@/services/riskService'
import type { Department } from '@/server/queries/lookupQueries'
import type { User } from '@/services/usersService'
import type { Site } from '@/services/sitesService'
import type { Activity } from '@/services/activitiesService'
import { getUsersCached, getDepartmentsCached, getSitesCached, getActivitiesCached } from '@/services/sharedCacheUtils'
import { deleteRiskAction, updateRiskStatusAction } from '@/server/actions/riskActions'
import { RiskStatus } from '@/types/risk/enums'
import { getLocalizedUrl } from '@/utils/i18n'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import type { Locale } from '@configs/i18n'
import { toUiPage, toUrlPage, parsePage, parsePageSize, DEFAULT_PAGE_SIZE } from '@/lib/pagination'
import ExportButton from '@/components/shared/ExportButton'
import { riskExportColumns } from '@/utils/exportColumns'

// ─── Empty state ──────────────────────────────────────────────────────────────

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
      <i className='ri-file-search-line' style={{ fontSize: 32, opacity: 0.4 }} />
    </Box>
    <Typography variant='h6' fontWeight={600} color='text.secondary' sx={{ mb: 1 }}>
      {hasFilters ? t?.common?.noResults : t?.table?.noRisks}
    </Typography>
    <Typography variant='body2' color='text.disabled' sx={{ mb: 3, maxWidth: 340, mx: 'auto' }}>
      {hasFilters ? t?.common?.noResultsHint : t?.table?.noRisksHint}
    </Typography>
    {!hasFilters && (
      <PermissionGate permission={PERMISSIONS.RISKS.CREATE}>
        <Button variant='contained' startIcon={<i className='ri-add-line' />} onClick={onCreateClick}>
          {t?.table?.addNew}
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

// ─── Container ────────────────────────────────────────────────────────────────

type RiskListTableProps = {
  initialData?: RiskResponse
  departments?: Department[]
  users?: User[]
  sites?: Site[]
  activities?: Activity[]
}

const RiskListTable = ({
  initialData,
  departments: ssrDepartments = [],
  users: ssrUsers = [],
  sites: ssrSites = [],
  activities: ssrActivities = []
}: RiskListTableProps = {}) => {
  const locale = useLocale()
  const router = useRouter()
  const searchParams = useSearchParams()
  const t = useRiskTranslations()


  // ── Data state ──
  // List rows use the lean RiskListItemDTO (no SDS fields, no nested arrays).
  // selectedRisk for edit uses full RiskDataType fetched on demand via getRiskById.
  const [data, setData] = useState<RiskListItemDTO[]>(initialData?.items ?? [])
  const [totalRows, setTotalRows] = useState(initialData?.totalCount ?? 0)
  const [loading, setLoading] = useState(false)

  // ── Pagination + filter state ──
  // URL uses 1-based page numbers. MUI uses 0-based internally.
  // All conversions go through src/lib/pagination.ts — no inline +1/-1 anywhere.
  const [page, setPage] = useState(() => toUiPage(parsePage(Object.fromEntries(searchParams))))
  const [pageSize, setPageSize] = useState(() => parsePageSize(Object.fromEntries(searchParams)))
  const [globalFilter, setGlobalFilter] = useState(() => searchParams.get('SearchTerm') || '')

  const [filters, setFilters] = useState(() => ({
    status: searchParams.get('status') || '',
    departmentId: searchParams.get('departmentId') || '',
    isChemical: searchParams.get('isChemical') || ''
  }))

  // ── Lookup data — SSR-fetched, passed as props, with client-side fallback for auth failures
  const [departments, setDepartments] = useState(ssrDepartments)
  const [users, setUsers] = useState(ssrUsers)
  const [sites, setSites] = useState(ssrSites)
  const [activities, setActivities] = useState(ssrActivities)

  // Client-side fallback for departments if SSR fails due to auth issues
  useEffect(() => {
    if (ssrDepartments.length > 0) setDepartments(ssrDepartments)

    if (ssrDepartments.length === 0) {
      getDepartmentsCached().then(clientDepartments => {
        setDepartments(clientDepartments)
      })
    }
  }, [ssrDepartments])

  // Client-side fallback for users if SSR fails due to auth issues
  useEffect(() => {
    if (ssrUsers.length > 0) setUsers(ssrUsers)

    if (ssrUsers.length === 0) {
      getUsersCached().then(clientUsers => {
        setUsers(clientUsers)
      })
    }
  }, [ssrUsers])

  // Client-side fallback for sites if SSR fails due to auth issues
  useEffect(() => {
    if (ssrSites.length > 0) setSites(ssrSites)

    if (ssrSites.length === 0) {
      getSitesCached().then(clientSites => {
        setSites(clientSites)
      })
    }
  }, [ssrSites])

  // Client-side fallback for activities if SSR fails due to auth issues
  useEffect(() => {
    if (ssrActivities.length > 0) setActivities(ssrActivities)

    if (ssrActivities.length === 0) {
      getActivitiesCached().then(clientActivities => {
        setActivities(clientActivities)
      })
    }
  }, [ssrActivities])

  const [statuses] = useState([
    { status: RiskStatus.Open, statusName: t?.enums?.riskStatus?.['0'] ?? 'Open' },
    { status: RiskStatus.InProgress, statusName: t?.enums?.riskStatus?.['1'] ?? 'In Progress' },
    { status: RiskStatus.Monitored, statusName: t?.enums?.riskStatus?.['2'] ?? 'Monitored' },
    { status: RiskStatus.Closed, statusName: t?.enums?.riskStatus?.['3'] ?? 'Closed' }
  ])

  // ── Modal + dialog state ──
  const [addRiskOpen, setAddRiskOpen] = useState(false)
  const [selectedRisk, setSelectedRisk] = useState<RiskDataType | null>(null)
  const [editLoadingId, setEditLoadingId] = useState<string | null>(null)
  const [statusUpdatingId, setStatusUpdatingId] = useState<string | null>(null)

  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; risk: RiskListItemDTO | null; deleting: boolean }>({
    open: false,
    risk: null,
    deleting: false
  })

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const showSnackbar = (message: string, severity: 'success' | 'error') =>
    setSnackbar({ open: true, message, severity })

  // ── Handlers ──
  // handleStatusChange receives a lean RiskListItemDTO row from the table.
  // The PUT endpoint requires the full RiskDataType payload — fetch full record first,
  // then send it back with only the status field changed.
  const handleStatusChange = async (risk: RiskListItemDTO, newStatus: number) => {
    setStatusUpdatingId(risk.id)

    const statusMeta: Record<number, { statusName: string; statusColor: string }> = {
      0: { statusName: t?.enums?.riskStatus?.['0'] ?? 'Open', statusColor: '🟢' },
      1: { statusName: t?.enums?.riskStatus?.['1'] ?? 'In Progress', statusColor: '🔵' },
      2: { statusName: t?.enums?.riskStatus?.['2'] ?? 'Monitored', statusColor: '🟡' },
      3: { statusName: t?.enums?.riskStatus?.['3'] ?? 'Closed', statusColor: '⚫' }
    }

    try {
      // Fetch the full record so the PUT body satisfies backend validation
      const full = await getRiskById(risk.id)
      const result = await updateRiskStatusAction(risk.id, { ...full, status: newStatus })

      if (!result.success) throw new Error(result.error ?? 'Failed to update status')
      setData(prev => prev.map(r => (r.id === risk.id ? { ...r, status: newStatus, ...statusMeta[newStatus] } : r)))
      showSnackbar(t?.table?.snackbar?.statusUpdated ?? 'Status updated', 'success')
    } catch {
      showSnackbar(t?.table?.snackbar?.statusUpdateFailed ?? 'Failed to update status', 'error')
    } finally {
      setStatusUpdatingId(null)
    }
  }

  // handleEditClick fetches the full RiskDataType on demand — only when the user
  // opens the edit form. The list table never holds the full detail payload.
  const handleEditClick = async (risk: RiskListItemDTO) => {
    setEditLoadingId(risk.id)

    try {
      const full = await getRiskById(risk.id)

      setSelectedRisk(full)
      setAddRiskOpen(true)
    } catch {
      showSnackbar(t?.table?.snackbar?.loadFailed ?? '...', 'error')
    } finally {
      setEditLoadingId(null)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!deleteDialog.risk) return
    setDeleteDialog(d => ({ ...d, deleting: true }))
    const result = await deleteRiskAction(deleteDialog.risk.id)

    if (result.success) {
      showSnackbar(t?.table?.delete?.success ?? '...', 'success')
      fetchRisks()
    } else {
      showSnackbar(t?.table?.delete?.failedHasRelated ?? t?.table?.delete?.failed ?? '...', 'error')
    }

    setDeleteDialog({ open: false, risk: null, deleting: false })
  }

  // hasHydratedRef: useRef so the guard never triggers a re-render.
  // It is set to true on the FIRST render only, then cleared so all
  // subsequent dependency changes (filters, page, pageSize) trigger fetchRisks.
  const hasHydratedRef = useRef(initialData !== undefined)
  const prevInitialDataRef = useRef(initialData)

  // When the server re-renders with new initialData (e.g. after a locale switch),
  // sync it directly into state so the table updates without a client fetch.
  useEffect(() => {
    if (initialData && initialData !== prevInitialDataRef.current) {
      prevInitialDataRef.current = initialData
      setData(initialData.items ?? [])
      setTotalRows(initialData.totalCount ?? 0)
      hasHydratedRef.current = false
    }
  }, [initialData])

  const fetchRisks = async () => {
    setLoading(true)
    const statusMap: Record<string, string> = { '0': 'open', '1': 'inprogress', '2': 'monitored', '3': 'closed' }

    try {
      const params: RiskParams = {
        Page: toUrlPage(page),
        PageSize: pageSize,
        SearchTerm: globalFilter || undefined,
        ...(filters.status !== '' && { status: statusMap[filters.status] || filters.status }),
        ...(filters.departmentId !== '' && { departmentId: filters.departmentId }),
        ...(filters.isChemical !== '' && { isChemical: filters.isChemical === 'true' })
      }

      const response: RiskResponse = await getRisks(params)

      setData(response.items || [])
      setTotalRows(response.totalCount || 0)
    } catch {
      setData([])
      setTotalRows(0)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (hasHydratedRef.current) {
      // Skip the very first run when server data was provided.
      // Clear the flag so every subsequent change triggers a real fetch.
      hasHydratedRef.current = false
      
return
    }

    fetchRisks()
  }, [page, pageSize, filters, globalFilter])

  // ── URL sync (state → URL only, never URL → state) ──
  // page is 0-based internally; URL uses 1-based via toUrlPage().
  useEffect(() => {
    if (hasHydratedRef.current) return
    const params = new URLSearchParams()

    if (globalFilter) params.set('SearchTerm', globalFilter)
    if (filters.status) params.set('status', filters.status)
    if (filters.departmentId) params.set('departmentId', filters.departmentId)
    if (filters.isChemical) params.set('isChemical', filters.isChemical)
    if (page > 0) params.set('page', String(toUrlPage(page)))
    if (pageSize !== DEFAULT_PAGE_SIZE) params.set('pageSize', String(pageSize))
    router.replace(`?${params.toString()}`, { scroll: false })
  }, [globalFilter, filters, page, pageSize])

  const hasFilters = !!globalFilter || !!filters.status || !!filters.departmentId || !!filters.isChemical
  const navigateTo = (id: string) => router.push(getLocalizedUrl(`/apps/risk/${id}/overview`, locale as Locale))

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Page Header */}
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
              <i className='ri-error-warning-line' style={{ fontSize: 18, color: 'var(--mui-palette-primary-main)' }} />
            </Box>
            <Typography variant='h5' fontWeight={700}>
              {t?.table?.title}
            </Typography>
          </Box>
          <Typography variant='body2' color='text.secondary' sx={{ ml: 6.25 }}>
            {t?.table?.filters}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
          <ExportButton
            fetcher={() => getRisks({ Page: 1, PageSize: 10000 }).then(r => r.items || [])}
            columns={riskExportColumns}
            filename='risk-register'
            sheetName='Risk Register'
            title='Risk Register Report'
            rtl={locale === 'ar'}
            permission={PERMISSIONS.EXPORT.ANY}
          />
          <PermissionGate permission={PERMISSIONS.RISKS.CREATE}>
            <Button
              variant='contained'
              startIcon={<i className='ri-add-line' />}
              onClick={() => {
                setSelectedRisk(null)
                setAddRiskOpen(true)
              }}
              sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 40, px: 2.5 }}
            >
              {t?.table?.addNew}
            </Button>
          </PermissionGate>
        </Box>
      </Box>

      {/* Filter bar */}
      <RiskTableFilters
        globalFilter={globalFilter}
        filters={filters}
        departments={departments}
        statuses={statuses}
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
        onRefresh={fetchRisks}
      />

      {/* Table / Empty / Loading */}
      {loading ? (
        <LoadingState />
      ) : data.length === 0 ? (
        <EmptyState
          hasFilters={hasFilters}
          t={t}
          onCreateClick={() => {
            setSelectedRisk(null)
            setAddRiskOpen(true)
          }}
        />
      ) : (
        <RiskTable
          rows={data}
          totalRows={totalRows}
          page={page}
          pageSize={pageSize}
          editLoadingId={editLoadingId}
          statusUpdatingId={statusUpdatingId}
          statuses={statuses}
          departments={departments}
          users={users}
          sites={sites}
          activities={activities}
          onRowClick={navigateTo}
          onEdit={handleEditClick}
          onDelete={risk => setDeleteDialog({ open: true, risk, deleting: false })}
          onStatusChange={handleStatusChange}
          onPageChange={setPage}
          onPageSizeChange={size => {
            setPageSize(size)
            setPage(0)
          }}
        />
      )}

      {/* Add / Edit Modal */}
      <AddRiskModal
        open={addRiskOpen}
        handleClose={() => {
          setAddRiskOpen(false)
          setSelectedRisk(null)
        }}
        riskData={selectedRisk}
        departments={departments}
        users={users}
        sites={sites}
        activities={activities}
        statuses={statuses.map(s => ({ ...s, status: s.status.toString() }))}
        onSuccess={() => {
          fetchRisks()
          showSnackbar(
            selectedRisk ? (t?.table?.snackbar?.updated ?? '...') : (t?.table?.snackbar?.created ?? '...'),
            'success'
          )
        }}
      />

      {/* Snackbar */}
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

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => !deleteDialog.deleting && setDeleteDialog({ open: false, risk: null, deleting: false })}
        maxWidth='xs'
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>{t?.table?.delete?.title}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {t?.table?.delete?.message
              ?.replace('{riskNumber}', deleteDialog.risk?.riskNumber ?? '')
              ?.replace('{title}', deleteDialog.risk?.title ?? '')}
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button
            variant='outlined'
            color='secondary'
            onClick={() => setDeleteDialog({ open: false, risk: null, deleting: false })}
            disabled={deleteDialog.deleting}
          >
            {t?.common?.cancel}
          </Button>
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
            {deleteDialog.deleting ? t?.common?.deleting : t?.common?.delete}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default RiskListTable
