'use client'

import { useEffect, useRef, useState } from 'react'
import { useParams } from 'next/navigation'

import {
  Box,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Drawer,
  IconButton
} from '@mui/material'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import EvacuationTemplateOverview from './EvacuationTemplateOverview'
import ExportButton from '@/components/shared/ExportButton'
import { evacTemplateExportColumns } from '@/utils/exportColumns'
import { useEvacuationTranslations } from '@/hooks/useEvacuationTranslations'
import type {
  EvacuationTemplateDto,
  EvacuationTemplateListResponse
} from '../../module2/evacuations/types/evacuation-contracts'
import {
  deleteEvacuationTemplateAction,
  toggleEvacuationTemplateAction
} from '@/server/actions/evacuationTemplateActions'
import EvacuationTemplatesTable from './EvacuationTemplatesTable'
import EvacuationTemplatesFilters from './EvacuationTemplatesFilters'
import AddEvacuationTemplateModal from './AddEvacuationTemplateModal'

type Props = {
  initialData?: EvacuationTemplateListResponse
}

const DEFAULT_PAGE_SIZE = 10

const EvacuationTemplatesListTable = ({ initialData }: Props) => {
  const { lang } = useParams()
  const t = useEvacuationTranslations()
  const tl = t.templates.list
  const tc = t.common

  // ── Hydration guard — TablePagination generates IDs that differ SSR vs CSR ──
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // ── Data state ──
  const [data, setData] = useState<EvacuationTemplateDto[]>(initialData?.items ?? [])
  const [totalRows, setTotalRows] = useState(initialData?.totalCount ?? 0)
  const [loading, setLoading] = useState(false)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  // ── Overview drawer state ──
  const [overviewItem, setOverviewItem] = useState<EvacuationTemplateDto | null>(null)
  const [overviewOpen, setOverviewOpen] = useState(false)

  // ── Pagination + search + isActive filter ──
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  const [search, setSearch] = useState('')
  const [isActive, setIsActive] = useState<'' | 'true' | 'false'>('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  // Debounce search — wait 400ms after user stops typing before fetching
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 400)

    
return () => clearTimeout(timer)
  }, [search])

  // ── Modal + dialog state ──
  const [createOpen, setCreateOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<EvacuationTemplateDto | null>(null)

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean
    item: EvacuationTemplateDto | null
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

  // ── Refs for stable async reads ──
  const searchRef = useRef(debouncedSearch)

  searchRef.current = debouncedSearch
  const isActiveRef = useRef(isActive)

  isActiveRef.current = isActive
  const pageRef = useRef(page)

  pageRef.current = page
  const pageSizeRef = useRef(pageSize)

  pageSizeRef.current = pageSize

  // ── Fetch data (CSR) — SearchTerm + isActive ──
  const fetchData = async () => {
    setLoading(true)

    try {
      const { default: axiosInstance } = await import('@/libs/axios')
      const { ENDPOINT_PATHS } = await import('@/configs/endpointPaths')

      const urlParams = new URLSearchParams()

      urlParams.set('Page', String(pageRef.current + 1))
      urlParams.set('PageSize', String(pageSizeRef.current))
      if (searchRef.current) urlParams.set('SearchTerm', searchRef.current)

      // isActive: only send when a specific value is selected
      if (isActiveRef.current === 'true') urlParams.set('isActive', 'true')
      if (isActiveRef.current === 'false') urlParams.set('isActive', 'false')

      const res = await axiosInstance.get(`${ENDPOINT_PATHS.evacuation.templates.list}/paged?${urlParams.toString()}`)
      const raw = res.data

      if (Array.isArray(raw)) {
        setData(raw)
        setTotalRows(raw.length)
      } else {
        setData(raw.items ?? [])
        setTotalRows(raw.totalCount ?? 0)
      }
    } catch {
      showSnackbar(tl.snackbar.loadFailed, 'error')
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pageSize, debouncedSearch, isActive])

  // ── Handlers ──
  const handleEdit = (item: EvacuationTemplateDto) => {
    setSelectedItem(item)
    setCreateOpen(true)
  }

  const handleView = (item: EvacuationTemplateDto) => {
    setOverviewItem(item)
    setOverviewOpen(true)
  }

  const handleToggle = async (item: EvacuationTemplateDto) => {
    setTogglingId(item.id)
    const result = await toggleEvacuationTemplateAction(item.id, !item.isActive)

    setTogglingId(null)

    if (result.success) {
      setData(prev => prev.map(d => (d.id === item.id ? { ...d, isActive: !item.isActive } : d)))
      showSnackbar(tl.snackbar.toggled, 'success')
    } else {
      showSnackbar(result.error ?? tl.snackbar.toggleFailed, 'error')
    }
  }

  const handleDeleteConfirm = async () => {
    if (!deleteDialog.item) return
    setDeleteDialog(d => ({ ...d, deleting: true }))
    const result = await deleteEvacuationTemplateAction(deleteDialog.item.id)

    setDeleteDialog({ open: false, item: null, deleting: false })
    if (result.success) {
      showSnackbar(tl.delete.success, 'success')
      fetchData()
    } else showSnackbar(tl.delete.failed, 'error')
  }

  const handleModalSuccess = () => {
    showSnackbar(selectedItem ? tl.snackbar.updated : tl.snackbar.created, 'success')
    fetchData()
  }

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          mb: 3,
          flexWrap: 'wrap',
          gap: 2
        }}
      >
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '10px',
                bgcolor: 'warning.lighter',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <i className='ri-file-list-3-line' style={{ fontSize: 18, color: 'var(--mui-palette-warning-main)' }} />
            </Box>
            <Typography variant='h5' fontWeight={700} color='text.primary'>
              {tl.title}
            </Typography>
          </Box>
          <Typography variant='body2' color='text.secondary' sx={{ ml: 6.25 }}>
            {tl.subtitle}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
          <PermissionGate permission={PERMISSIONS.EVACUATION.TEMPLATES_MANAGE}>
            <Button
              variant='contained'
              color='warning'
              startIcon={<i className='ri-add-line' />}
              onClick={() => {
                setSelectedItem(null)
                setCreateOpen(true)
              }}
              sx={{ borderRadius: '12px', fontWeight: 700, height: 40, px: 2.5 }}
            >
              {tl.addNew}
            </Button>
          </PermissionGate>
          <ExportButton
            fetcher={async () => {
              const { default: axiosInstance } = await import('@/libs/axios')
              const { ENDPOINT_PATHS } = await import('@/configs/endpointPaths')
              const res = await axiosInstance.get(`${ENDPOINT_PATHS.evacuation.templates.list}/paged?Page=1&PageSize=10000`)
              return (res.data?.items ?? res.data ?? [])
            }}
            columns={evacTemplateExportColumns}
            filename="Evacuation_Templates"
            sheetName="Templates"
            title="Evacuation Templates"
            langValue={lang as string}
            permission={PERMISSIONS.EXPORT.ANY}
          />
        </Box>
      </Box>

      {/* Filters + Table — only render after mount to avoid TablePagination ID mismatch */}
      {mounted ? (
        <>
          <EvacuationTemplatesFilters
            search={search}
            isActive={isActive}
            loading={loading}
            onSearchChange={v => {
              setSearch(v)
              setPage(0)
            }}
            onIsActiveChange={v => {
              setIsActive(v)
              setPage(0)
            }}
            onRefresh={fetchData}
          />

          <EvacuationTemplatesTable
            data={data}
            totalRows={totalRows}
            page={page}
            pageSize={pageSize}
            loading={loading}
            togglingId={togglingId}
            onPageChange={p => setPage(p)}
            onPageSizeChange={s => {
              setPageSize(s)
              setPage(0)
            }}
            onView={handleView}
            onEdit={handleEdit}
            onDelete={item => setDeleteDialog({ open: true, item, deleting: false })}
            onToggle={handleToggle}
          />
        </>
      ) : (

        /* Skeleton placeholder while hydrating */
        <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '16px', p: 4, textAlign: 'center' }}>
          <i className='ri-loader-4-line' style={{ fontSize: 28, opacity: 0.2 }} />
        </Box>
      )}

      {/* Create / Edit modal */}
      <AddEvacuationTemplateModal
        open={createOpen}
        item={selectedItem}
        onClose={() => {
          setCreateOpen(false)
          setSelectedItem(null)
        }}
        onSuccess={handleModalSuccess}
      />

      {/* Delete confirmation */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => !deleteDialog.deleting && setDeleteDialog({ open: false, item: null, deleting: false })}
        maxWidth='xs'
        fullWidth
        slotProps={{ paper: { sx: { borderRadius: '16px' } } }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>{tl.delete.title}</DialogTitle>
        <DialogContent>
          <DialogContentText>{tl.delete.message}</DialogContentText>
          {deleteDialog.item && (
            <Box
              sx={{
                mt: 2,
                p: 1.5,
                borderRadius: '10px',
                bgcolor: 'warning.lighter',
                border: '1px solid',
                borderColor: 'warning.light'
              }}
            >
              <Typography variant='body2' color='warning.dark' fontWeight={600}>
                ⚠ {deleteDialog.item.name}
              </Typography>
              <Typography variant='caption' color='text.secondary'>
                {deleteDialog.item.emergencyType}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button
            variant='outlined'
            onClick={() => setDeleteDialog({ open: false, item: null, deleting: false })}
            disabled={deleteDialog.deleting}
            sx={{ borderRadius: '10px' }}
          >
            {tc.cancel ?? 'Cancel'}
          </Button>
          <Button
            variant='contained'
            color='error'
            onClick={handleDeleteConfirm}
            disabled={deleteDialog.deleting}
            startIcon={deleteDialog.deleting ? <CircularProgress size={14} color='inherit' /> : undefined}
            sx={{ borderRadius: '10px' }}
          >
            {deleteDialog.deleting ? (tc.deleting ?? 'Deleting...') : (tc.delete ?? 'Delete')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar(s => ({ ...s, open: false }))}
          sx={{ borderRadius: '12px' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* Overview Drawer */}
      <Drawer
        anchor='right'
        open={overviewOpen}
        onClose={() => setOverviewOpen(false)}
        slotProps={{ paper: { sx: { width: { xs: '100%', sm: 680, md: 780 }, p: 0 } } }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 3,
            py: 2,
            borderBottom: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            position: 'sticky',
            top: 0,
            zIndex: 1
          }}
        >
          <Typography variant='h6' fontWeight={700}>
            {t.templates.page.title}
          </Typography>
          <IconButton
            onClick={() => setOverviewOpen(false)}
            size='small'
            sx={{ bgcolor: 'action.hover', borderRadius: '8px' }}
          >
            <i className='ri-close-line' style={{ fontSize: 18 }} />
          </IconButton>
        </Box>
        <Box sx={{ p: 3, overflowY: 'auto' }}>
          {overviewItem && (
            <EvacuationTemplateOverview
              template={overviewItem}
              onRefresh={() => {
                fetchData()
                setOverviewOpen(false)
              }}
              onDelete={() => {
                fetchData()
                setOverviewOpen(false)
              }}
            />
          )}
        </Box>
      </Drawer>
    </Box>
  )
}

export default EvacuationTemplatesListTable
