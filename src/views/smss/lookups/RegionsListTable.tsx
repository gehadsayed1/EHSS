'use client'

/**
 * RegionsListTable — container for the Regions tab.
 */

import { useEffect, useRef, useState, useMemo } from 'react'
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
import { getRegionsPaged } from '@/services/lookupService'
import type { RegionListItemDTO, RegionListResponse, RegionParams } from '@/services/lookupService'
import { deleteRegionAction, toggleRegionAction } from '@/server/actions/regionActions'
import { getLookupAllCached } from '@/services/sharedCacheUtils'
import { toUiPage, toUrlPage, parsePage, parsePageSize, DEFAULT_PAGE_SIZE } from '@/lib/pagination'
import ExportButton from '@/components/shared/ExportButton'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { regionExportColumns } from '@/utils/exportColumns'
import RegionsTable from './RegionsTable'
import RegionsFilters from './RegionsFilters'
import AddRegionModal from './AddRegionModal'

type Props = {
  initialData?: RegionListResponse
  allCities?: { regionCode: string }[]
}

const RegionsListTable = ({ initialData, allCities: ssrCities = [] }: Props) => {
  const { lang } = useParams()
  const t = useLookupsTranslations()
  const router = useRouter()
  const searchParams = useSearchParams()

  const [data, setData] = useState<RegionListItemDTO[]>(initialData?.items ?? [])
  const [totalRows, setTotalRows] = useState(initialData?.totalCount ?? 0)
  const [loading, setLoading] = useState(false)

  // City count data — seeded from SSR prop, falls back to CSR fetch
  const [allCities, setAllCities] = useState<{ regionCode: string }[]>(ssrCities)

  useEffect(() => {
    if (ssrCities.length > 0) {
      setAllCities(ssrCities)
    } else {
      getLookupAllCached().then(all => {
        if (all.cities.length > 0) setAllCities(all.cities)
      })
    }
  }, [ssrCities])

  // Build regionCode → city count map
  const cityCountMap = useMemo(() => {
    const map = new Map<string, number>()
    allCities.forEach(c => {
      map.set(c.regionCode, (map.get(c.regionCode) ?? 0) + 1)
    })
    return map
  }, [allCities])

  // W1 FIX: Only read URL params when this tab is actually active.
  const [page, setPage] = useState(() => {
    const currentTab = searchParams.get('tab') ?? 'activities'
    return currentTab === 'regions' ? toUiPage(parsePage(Object.fromEntries(searchParams))) : 0
  })
  const [pageSize, setPageSize] = useState(() => {
    const currentTab = searchParams.get('tab') ?? 'activities'
    return currentTab === 'regions' ? parsePageSize(Object.fromEntries(searchParams)) : 10
  })
  const [search, setSearch] = useState(() => {
    const currentTab = searchParams.get('tab') ?? 'activities'
    return currentTab === 'regions' ? searchParams.get('SearchTerm') || '' : ''
  })
  const [filters, setFilters] = useState(() => {
    const currentTab = searchParams.get('tab') ?? 'activities'
    return { isActive: currentTab === 'regions' ? searchParams.get('isActive') || '' : '' }
  })

  const [createOpen, setCreateOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<RegionListItemDTO | null>(null)
  const [editLoadingId, setEditLoadingId] = useState<number | null>(null)
  const [toggleLoadingId, setToggleLoadingId] = useState<number | null>(null)
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean
    item: RegionListItemDTO | null
    deleting: boolean
  }>({ open: false, item: null, deleting: false })
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const showSnackbar = (message: string, severity: 'success' | 'error') =>
    setSnackbar({ open: true, message, severity })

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

  const fetchData = async () => {
    setLoading(true)
    try {
      const params: RegionParams = {
        Page: toUrlPage(page),
        PageSize: pageSize,
        SearchTerm: search || undefined,
        isActive: filters.isActive !== '' ? filters.isActive === 'true' : undefined
      }
      const response = await getRegionsPaged(params)
      setData(response.items ?? [])
      setTotalRows(response.totalCount ?? 0)
    } catch {
      setData([])
      setTotalRows(0)
      showSnackbar(t?.regions?.snackbar?.loadFailed ?? 'Failed to load regions', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (hasHydratedRef.current) {
      hasHydratedRef.current = false
      return
    }
    fetchData()
  }, [page, pageSize, search, filters])

  useEffect(() => {
    if (hasHydratedRef.current) return
    const params = new URLSearchParams()
    params.set('tab', 'regions')
    if (search) params.set('SearchTerm', search)
    if (filters.isActive) params.set('isActive', filters.isActive)
    if (page > 0) params.set('page', String(toUrlPage(page)))
    if (pageSize !== DEFAULT_PAGE_SIZE) params.set('pageSize', String(pageSize))
    router.replace(`?${params.toString()}`, { scroll: false })
  }, [search, filters, page, pageSize])

  const handleEditClick = (item: RegionListItemDTO) => {
    setSelectedItem(item)
    setCreateOpen(true)
  }

  const handleToggle = async (item: RegionListItemDTO) => {
    setToggleLoadingId(item.id)
    const result = await toggleRegionAction(item.id, !item.isActive)
    if (result.success) {
      setData(prev => prev.map(r => (r.id === item.id ? { ...r, isActive: !item.isActive } : r)))
      showSnackbar(t?.regions?.snackbar?.toggleSuccess ?? 'Status updated', 'success')
    } else {
      showSnackbar(t?.regions?.snackbar?.toggleFailed ?? 'Failed to update status', 'error')
    }
    setToggleLoadingId(null)
  }

  const handleDeleteConfirm = async () => {
    if (!deleteDialog.item) return
    setDeleteDialog(d => ({ ...d, deleting: true }))
    const result = await deleteRegionAction(deleteDialog.item.id)
    if (result.success) {
      showSnackbar(t?.regions?.delete?.success ?? 'Deleted successfully', 'success')
      fetchData()
    } else {
      showSnackbar(result.error ?? t?.regions?.delete?.failed ?? 'Delete failed', 'error')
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
              <i className='ri-map-2-line' style={{ fontSize: 18, color: 'var(--mui-palette-primary-main)' }} />
            </Box>
            <Typography variant='h5' fontWeight={700}>
              {t?.regions?.title ?? 'Regions'}
            </Typography>
          </Box>
          <Typography variant='body2' color='text.secondary' sx={{ ml: 6.25 }}>
            {totalRows} {t?.common?.results ?? 'results'}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <ExportButton
            fetcher={async () => {
              const result = await getRegionsPaged({ PageSize: 10000 })
              return result.items || []
            }}
            columns={regionExportColumns}
            filename='regions'
            sheetName='Regions'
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
              {t?.regions?.addNew ?? 'Add Region'}
            </Button>
          </PermissionGate>
        </Box>
      </Box>

      {/* Filters */}
      <RegionsFilters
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
            {hasFilters ? t?.common?.noResults : t?.regions?.noItems}
          </Typography>
          <Typography variant='body2' color='text.disabled' sx={{ mb: 3, maxWidth: 340, mx: 'auto' }}>
            {hasFilters ? t?.common?.noResultsHint : t?.regions?.noItemsHint}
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
                {t?.regions?.addNew ?? 'Add Region'}
              </Button>
            </PermissionGate>
          )}
        </Card>
      ) : (
        <RegionsTable
          rows={data}
          totalRows={totalRows}
          page={page}
          pageSize={pageSize}
          editLoadingId={editLoadingId}
          toggleLoadingId={toggleLoadingId}
          cityCountMap={cityCountMap}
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

      <AddRegionModal
        open={createOpen}
        item={selectedItem}
        onClose={() => {
          setCreateOpen(false)
          setSelectedItem(null)
        }}
        onSuccess={() => {
          fetchData()
          showSnackbar(
            selectedItem ? (t?.regions?.snackbar?.updated ?? 'Updated') : (t?.regions?.snackbar?.created ?? 'Created'),
            'success'
          )
        }}
      />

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

      <Dialog
        open={deleteDialog.open}
        onClose={() => !deleteDialog.deleting && setDeleteDialog({ open: false, item: null, deleting: false })}
        maxWidth='xs'
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>{t?.regions?.delete?.title ?? 'Delete Region'}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {(t?.regions?.delete?.message ?? 'Are you sure you want to delete {code}?').replace(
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

export default RegionsListTable
