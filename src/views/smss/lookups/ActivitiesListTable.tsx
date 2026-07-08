'use client'

/**
 * ActivitiesListTable — container for the Activities tab.
 * Owns all state: data, pagination, filters, loading, dialogs.
 */

import { useEffect, useRef, useState } from 'react'
import { useParams, useSearchParams, useRouter } from 'next/navigation'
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
import { useLookupsTranslations } from '@/hooks/useLookupsTranslations'
import { getActivitiesPaged } from '@/services/lookupService'
import type { ActivityListItemDTO, ActivityListResponse, ActivityParams } from '@/services/lookupService'
import { deleteActivityAction, toggleActivityAction } from '@/server/actions/activityActions'
import { toUiPage, toUrlPage, parsePage, parsePageSize, DEFAULT_PAGE_SIZE } from '@/lib/pagination'
import ExportButton from '@/components/shared/ExportButton'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { activityExportColumns } from '@/utils/exportColumns'
import ActivitiesTable from './ActivitiesTable'
import ActivitiesFilters from './ActivitiesFilters'
import AddActivityModal from './AddActivityModal'

type Props = {
  initialData?: ActivityListResponse
}

const ActivitiesListTable = ({ initialData }: Props) => {
  const { lang } = useParams()
  const t = useLookupsTranslations()
  const router = useRouter()
  const searchParams = useSearchParams()

  // ── Data state ──
  const [data, setData] = useState<ActivityListItemDTO[]>(initialData?.items ?? [])
  const [totalRows, setTotalRows] = useState(initialData?.totalCount ?? 0)
  const [loading, setLoading] = useState(false)

  // ── Pagination + filter state (URL-first, tab-guarded) ──
  // W1 FIX: Only read URL params when this tab is actually active.
  // Prevents cross-contamination when switching from another tab that had filters set.
  const [page, setPage] = useState(() => {
    const currentTab = searchParams.get('tab') ?? 'activities'
    return currentTab === 'activities' ? toUiPage(parsePage(Object.fromEntries(searchParams))) : 0
  })
  const [pageSize, setPageSize] = useState(() => {
    const currentTab = searchParams.get('tab') ?? 'activities'
    return currentTab === 'activities' ? parsePageSize(Object.fromEntries(searchParams)) : 10
  })
  const [search, setSearch] = useState(() => {
    const currentTab = searchParams.get('tab') ?? 'activities'
    return currentTab === 'activities' ? searchParams.get('SearchTerm') || '' : ''
  })
  const [filters, setFilters] = useState(() => {
    const currentTab = searchParams.get('tab') ?? 'activities'
    return {
      isActive: currentTab === 'activities' ? searchParams.get('isActive') || '' : ''
    }
  })

  // ── Modal + dialog state ──
  const [createOpen, setCreateOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<ActivityListItemDTO | null>(null)
  const [editLoadingId, setEditLoadingId] = useState<number | null>(null)
  const [toggleLoadingId, setToggleLoadingId] = useState<number | null>(null)
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean
    item: ActivityListItemDTO | null
    deleting: boolean
  }>({ open: false, item: null, deleting: false })
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const showSnackbar = (message: string, severity: 'success' | 'error') =>
    setSnackbar({ open: true, message, severity })

  // ── Hydration guard ──
  const hasHydratedRef = useRef(initialData !== undefined)
  const prevInitialDataRef = useRef(initialData)

  useEffect(() => {
    if (initialData && initialData !== prevInitialDataRef.current) {
      prevInitialDataRef.current = initialData
      setData(initialData.items ?? [])
      setTotalRows(initialData.totalCount ?? 0)
      hasHydratedRef.current = false
    }
  }, [initialData])

  // ── Fetch function ──
  const fetchData = async () => {
    setLoading(true)
    try {
      const params: ActivityParams = {
        Page: toUrlPage(page),
        PageSize: pageSize,
        SearchTerm: search || undefined,
        isActive: filters.isActive !== '' ? filters.isActive === 'true' : undefined
      }
      const response: ActivityListResponse = await getActivitiesPaged(params)
      setData(response.items ?? [])
      setTotalRows(response.totalCount ?? 0)
    } catch {
      setData([])
      setTotalRows(0)
      showSnackbar(t?.activities?.snackbar?.loadFailed ?? 'Failed to load activities', 'error')
    } finally {
      setLoading(false)
    }
  }

  // ── Fetch effect (skip first run when SSR data provided) ──
  useEffect(() => {
    if (hasHydratedRef.current) {
      hasHydratedRef.current = false
      return
    }
    fetchData()
  }, [page, pageSize, search, filters])

  // ── URL sync effect ──
  useEffect(() => {
    if (hasHydratedRef.current) return
    const params = new URLSearchParams()
    params.set('tab', 'activities')
    if (search) params.set('SearchTerm', search)
    if (filters.isActive) params.set('isActive', filters.isActive)
    if (page > 0) params.set('page', String(toUrlPage(page)))
    if (pageSize !== DEFAULT_PAGE_SIZE) params.set('pageSize', String(pageSize))
    router.replace(`?${params.toString()}`, { scroll: false })
  }, [search, filters, page, pageSize])

  // ── Handlers ──
  const handleEditClick = (item: ActivityListItemDTO) => {
    setSelectedItem(item)
    setCreateOpen(true)
  }

  const handleToggle = async (item: ActivityListItemDTO) => {
    setToggleLoadingId(item.id)
    const result = await toggleActivityAction(item.id, !item.isActive)
    if (result.success) {
      setData(prev => prev.map(a => (a.id === item.id ? { ...a, isActive: !item.isActive } : a)))
      showSnackbar(t?.activities?.snackbar?.toggleSuccess ?? 'Status updated', 'success')
    } else {
      showSnackbar(t?.activities?.snackbar?.toggleFailed ?? 'Failed to update status', 'error')
    }
    setToggleLoadingId(null)
  }

  const handleDeleteConfirm = async () => {
    if (!deleteDialog.item) return
    setDeleteDialog(d => ({ ...d, deleting: true }))
    const result = await deleteActivityAction(deleteDialog.item.id)
    if (result.success) {
      showSnackbar(t?.activities?.delete?.success ?? 'Deleted successfully', 'success')
      fetchData()
    } else {
      showSnackbar(result.error ?? t?.activities?.delete?.failed ?? 'Delete failed', 'error')
    }
    setDeleteDialog({ open: false, item: null, deleting: false })
  }

  const hasFilters = !!search || !!filters.isActive

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Header */}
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
              <i className='ri-run-line' style={{ fontSize: 18, color: 'var(--mui-palette-primary-main)' }} />
            </Box>
            <Typography variant='h5' fontWeight={700}>
              {t?.activities?.title ?? 'Activities'}
            </Typography>
          </Box>
          <Typography variant='body2' color='text.secondary' sx={{ ml: 6.25 }}>
            {totalRows} {t?.common?.results ?? 'results'}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <ExportButton
            fetcher={async () => {
              const result = await getActivitiesPaged({ PageSize: 10000 })
              return result.items || []
            }}
            columns={activityExportColumns}
            filename='activities'
            sheetName='Activities'
            langValue={lang as string}
            permission={PERMISSIONS.EXPORT.ANY}
          />
          <PermissionGate permission={PERMISSIONS.LOOKUPS.CREATE}>
            <Button
              variant='contained'
              startIcon={<i className='ri-add-line' />}
              onClick={() => {
                setSelectedItem(null)
                setCreateOpen(true)
              }}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                borderRadius: '10px',
                height: 40,
                px: 2.5
              }}
            >
              {t?.activities?.addNew ?? 'Add Activity'}
            </Button>
          </PermissionGate>
        </Box>
      </Box>

      {/* Filters */}
      <ActivitiesFilters
        search={search}
        filters={filters}
        loading={loading}
        onSearchChange={v => {
          setSearch(v)
          setPage(0)
        }}
        onFiltersChange={f => {
          setFilters(f)
          setPage(0)
        }}
        onRefresh={fetchData}
      />

      {/* Table / Empty / Loading */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 10 }}>
          <CircularProgress size={36} />
        </Box>
      ) : data.length === 0 ? (
        <Card
          elevation={0}
          sx={{ border: '2px dashed', borderColor: 'divider', borderRadius: '14px', textAlign: 'center', py: 8, px: 3 }}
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
            {hasFilters ? t?.common?.noResults : t?.activities?.noItems}
          </Typography>
          <Typography variant='body2' color='text.disabled' sx={{ mb: 3, maxWidth: 340, mx: 'auto' }}>
            {hasFilters ? t?.common?.noResultsHint : t?.activities?.noItemsHint}
          </Typography>
          {!hasFilters && (
            <PermissionGate permission={PERMISSIONS.LOOKUPS.CREATE}>
              <Button
                variant='contained'
                startIcon={<i className='ri-add-line' />}
                onClick={() => {
                  setSelectedItem(null)
                  setCreateOpen(true)
                }}
              >
                {t?.activities?.addNew ?? 'Add Activity'}
              </Button>
            </PermissionGate>
          )}
        </Card>
      ) : (
        <ActivitiesTable
          rows={data}
          totalRows={totalRows}
          page={page}
          pageSize={pageSize}
          editLoadingId={editLoadingId}
          toggleLoadingId={toggleLoadingId}
          onEdit={handleEditClick}
          onDelete={item => setDeleteDialog({ open: true, item, deleting: false })}
          onToggle={handleToggle}
          onPageChange={setPage}
          onPageSizeChange={size => {
            setPageSize(size)
            setPage(0)
          }}
        />
      )}

      {/* Add / Edit Modal */}
      <AddActivityModal
        open={createOpen}
        item={selectedItem}
        onClose={() => {
          setCreateOpen(false)
          setSelectedItem(null)
        }}
        onSuccess={() => {
          fetchData()
          showSnackbar(
            selectedItem
              ? (t?.activities?.snackbar?.updated ?? 'Updated')
              : (t?.activities?.snackbar?.created ?? 'Created'),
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

      {/* Delete Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => !deleteDialog.deleting && setDeleteDialog({ open: false, item: null, deleting: false })}
        maxWidth='xs'
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>{t?.activities?.delete?.title ?? 'Delete Activity'}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {(t?.activities?.delete?.message ?? 'Are you sure you want to delete {code}?').replace(
              '{code}',
              deleteDialog.item?.code ?? ''
            )}
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button
            variant='outlined'
            color='secondary'
            onClick={() => setDeleteDialog({ open: false, item: null, deleting: false })}
            disabled={deleteDialog.deleting}
            sx={{ borderRadius: '6px' }}
          >
            {t?.common?.cancel ?? 'Cancel'}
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
            sx={{ borderRadius: '6px' }}
          >
            {deleteDialog.deleting ? t?.common?.deleting : t?.common?.delete}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default ActivitiesListTable
