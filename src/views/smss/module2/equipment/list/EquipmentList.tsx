'use client'

import { useState, useCallback, useRef } from 'react'

import { useParams, useRouter } from 'next/navigation'

import {
  Box,
  Typography,
  Button,
  Alert,
  Snackbar,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress
} from '@mui/material'
import { Wrench } from 'lucide-react'

import EquipmentFilters, { type EquipmentFiltersState } from '../components/EquipmentFilters'
import EquipmentTable from '../components/EquipmentTable'
import CreateEquipmentForm from '../forms/CreateEquipmentForm'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { deleteEquipmentAction } from '@/server/actions/equipmentActions'

import type { EquipmentDTO, EquipmentTypeDTO, PagedResult } from '@/types/equipment'
import { parsePage, parsePageSize, DEFAULT_PAGE_SIZE, toUrlPage } from '@/lib/pagination'
import { useEquipmentTranslations } from '@/hooks/useEquipmentTranslations'
import ExportButton from '@/components/shared/ExportButton'
import { equipmentExportColumns } from '@/utils/exportColumns'
import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

// ─── Empty state ──────────────────────────────────────────────────────────────

const EmptyState = ({
  hasFilters,
  t,
  onCreateSuccess,
  ssrTypes,
  ssrDepartments
}: {
  hasFilters: boolean
  t: ReturnType<typeof useEquipmentTranslations>
  onCreateSuccess: () => void
  ssrTypes: EquipmentTypeDTO[]
  ssrDepartments: Array<{ id: string; name: string; nameAr?: string }>
}) => (
  <Box
    sx={{
      border: '2px dashed',
      borderColor: 'divider',
      borderRadius: '14px',
      textAlign: 'center',
      py: 10,
      px: 3
    }}
  >
    <Box
      sx={{
        width: 64,
        height: 64,
        borderRadius: '50%',
        bgcolor: 'primary.lighter',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        mb: 2
      }}
    >
      <i className='ri-tools-line' style={{ fontSize: 32, color: 'var(--mui-palette-primary-main)', opacity: 0.6 }} />
    </Box>
    <Typography variant='h6' fontWeight={600} color='text.secondary' sx={{ mb: 1 }}>
      {hasFilters
        ? (t?.list?.empty?.noResults ?? 'No results found')
        : (t?.list?.empty?.noEquipment ?? 'No equipment yet')}
    </Typography>
    <Typography variant='body2' color='text.disabled' sx={{ mb: 3, maxWidth: 340, mx: 'auto' }}>
      {hasFilters
        ? (t?.list?.empty?.noResultsHint ?? 'Try adjusting your filters')
        : (t?.list?.empty?.noEquipmentHint ?? 'Add your first equipment asset to get started')}
    </Typography>
    {!hasFilters && (
      <PermissionGate permission={PERMISSIONS.EQUIPMENT.CREATE}>
        <OpenDialogOnElementClick
          element={Button}
          elementProps={{
            variant: 'contained',
            startIcon: <i className='ri-add-line' />,
            children: t?.list?.empty?.createFirst ?? 'Add Equipment'
          }}
          dialog={CreateEquipmentForm}
          dialogProps={{ ssrTypes, ssrDepartments, onSuccess: onCreateSuccess }}
        />
      </PermissionGate>
    )}
  </Box>
)

// ─── Container ────────────────────────────────────────────────────────────────

type Props = {
  initialEquipment: PagedResult<EquipmentDTO> | undefined
  initialTypes: EquipmentTypeDTO[]
  ssrDepartments?: Array<{ id: string; name: string; nameAr?: string }>
}

const EquipmentList = ({ initialEquipment, initialTypes, ssrDepartments = [] }: Props) => {
  const router = useRouter()
  const { lang } = useParams()
  const langValue = (Array.isArray(lang) ? lang[0] : lang) || 'en'
  const t = useEquipmentTranslations()

  const data: EquipmentDTO[] = initialEquipment?.items ?? []
  const totalRows = initialEquipment?.totalCount ?? 0

  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)

  const [filters, setFilters] = useState<EquipmentFiltersState>(() => {
    if (typeof window === 'undefined') return { searchTerm: '', status: '', typeId: '' }
    const p = new URLSearchParams(window.location.search)

    
return {
      searchTerm: p.get('SearchTerm') || '',
      status: p.get('status') || '',
      typeId: p.get('typeId') || ''
    }
  })

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const [editTarget, setEditTarget] = useState<EquipmentDTO | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<EquipmentDTO | null>(null)
  const [deleting, setDeleting] = useState(false)

  const debounceTimer = useRef<NodeJS.Timeout | null>(null)
  const routerRef = useRef(router)

  routerRef.current = router

  const showSnackbar = useCallback(
    (message: string, severity: 'success' | 'error') => setSnackbar({ open: true, message, severity }),
    []
  )

  const syncUrl = useCallback((newFilters: EquipmentFiltersState, newPage: number, newPageSize: number) => {
    if (typeof window === 'undefined') return
    const p = new URLSearchParams()

    if (newFilters.searchTerm) p.set('SearchTerm', newFilters.searchTerm)
    if (newFilters.status) p.set('status', newFilters.status)
    if (newFilters.typeId) p.set('typeId', newFilters.typeId)
    if (newPage > 0) p.set('page', String(toUrlPage(newPage)))
    if (newPageSize !== DEFAULT_PAGE_SIZE) p.set('pageSize', String(newPageSize))
    const newUrl = `?${p.toString()}`

    if (newUrl !== window.location.search) routerRef.current.replace(newUrl, { scroll: false })
  }, [])

  const handleFiltersChange = useCallback(
    (newFilters: EquipmentFiltersState) => {
      setFilters(newFilters)
      setPage(0)
      if (debounceTimer.current) clearTimeout(debounceTimer.current)
      debounceTimer.current = setTimeout(() => syncUrl(newFilters, 0, pageSize), 400)
    },
    [pageSize, syncUrl]
  )

  const handleClearFilters = useCallback(() => {
    const empty: EquipmentFiltersState = { searchTerm: '', status: '', typeId: '' }

    setFilters(empty)
    setPage(0)
    syncUrl(empty, 0, pageSize)
  }, [pageSize, syncUrl])

  const handlePageChange = useCallback(
    (newPage: number) => {
      setPage(newPage)
      syncUrl(filters, newPage, pageSize)
    },
    [filters, pageSize, syncUrl]
  )

  const handlePageSizeChange = useCallback(
    (newSize: number) => {
      setPageSize(newSize)
      setPage(0)
      syncUrl(filters, 0, newSize)
    },
    [filters, syncUrl]
  )

  const handleCreateSuccess = useCallback(() => {
    showSnackbar(t?.list?.snackbar?.createSuccess ?? 'Equipment created successfully', 'success')
    routerRef.current.refresh()
  }, [showSnackbar, t?.list?.snackbar])

  const handleEdit = useCallback((eq: EquipmentDTO) => {
    setEditTarget(eq)
  }, [])

  const handleEditSuccess = useCallback(() => {
    showSnackbar(t?.list?.snackbar?.updateSuccess ?? 'Equipment updated successfully', 'success')
    setEditTarget(null)
    routerRef.current.refresh()
  }, [showSnackbar, t?.list?.snackbar])

  const handleDelete = useCallback((eq: EquipmentDTO) => {
    setDeleteTarget(eq)
  }, [])

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget) return
    setDeleting(true)

    try {
      const result = await deleteEquipmentAction(deleteTarget.id)

      if (result.success) {
        showSnackbar(t?.list?.snackbar?.deleteSuccess ?? 'Equipment deleted successfully', 'success')
        setDeleteTarget(null)
        routerRef.current.refresh()
      } else {
        showSnackbar(result.error ?? t?.list?.snackbar?.deleteFailed ?? 'Failed to delete equipment', 'error')
        setDeleteTarget(null)
      }
    } catch {
      showSnackbar(t?.common?.unexpectedError ?? 'An unexpected error occurred', 'error')
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }, [deleteTarget, showSnackbar, t?.list?.snackbar, t?.common])

  const isAr = langValue === 'ar'

  const hasFilters = !!(filters.searchTerm || filters.status || filters.typeId)

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Page header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2
        }}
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
              <Wrench style={{ width: 18, height: 18, color: 'var(--mui-palette-primary-main)' }} />
            </Box>
            <Typography variant='h5' fontWeight={700}>
              {t?.list?.title ?? 'Equipment'}
            </Typography>
          </Box>
          <Typography variant='body2' color='text.secondary' sx={{ ml: 6.25 }}>
            {t?.list?.subtitle ?? 'Manage your equipment assets and lifecycle'}
          </Typography>
        </Box>

        {/* Right-side actions */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          {/* Admin shortcut: Types */}
          <Tooltip title={t?.types?.page?.title ?? 'Equipment Types'}>
            <Button
              component='a'
              href={`/${langValue}/operations-safety/equipment/types`}
              variant='outlined'
              color='inherit'
              size='small'
              startIcon={<i className='ri-price-tag-3-line' />}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                borderRadius: '10px',
                height: 36,
                px: 2,
                borderColor: 'divider',
                color: 'text.secondary',
                '&:hover': { borderColor: 'primary.main', color: 'primary.main', bgcolor: 'primary.lighter' }
              }}
            >
              {t?.types?.page?.title ?? 'Types'}
            </Button>
          </Tooltip>

          {/* Admin shortcut: Checklists */}
          <Tooltip title={t?.checklists?.page?.title ?? 'Checklists'}>
            <Button
              component='a'
              href={`/${langValue}/operations-safety/equipment/checklists`}
              variant='outlined'
              color='inherit'
              size='small'
              startIcon={<i className='ri-list-check-2' />}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                borderRadius: '10px',
                height: 36,
                px: 2,
                borderColor: 'divider',
                color: 'text.secondary',
                '&:hover': { borderColor: 'primary.main', color: 'primary.main', bgcolor: 'primary.lighter' }
              }}
            >
              {t?.checklists?.page?.title ?? 'Checklists'}
            </Button>
          </Tooltip>

          <ExportButton
            fetcher={async () => {
              const resp = await axiosInstance.get(ENDPOINT_PATHS.equipment.assets.listPaged, { params: { Page: 1, PageSize: 10000 } })
              return (resp.data as PagedResult<EquipmentDTO>).items || []
            }}
            columns={equipmentExportColumns}
            filename='equipment'
            sheetName='Equipment'
            langValue={langValue}
            permission={PERMISSIONS.EXPORT.ANY}
          />
          {/* Create equipment */}
          <PermissionGate permission={PERMISSIONS.EQUIPMENT.CREATE}>
            <OpenDialogOnElementClick
              element={Button}
              elementProps={{
                variant: 'contained',
                startIcon: <i className='ri-add-line' />,
                sx: { textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 40, px: 2.5 },
                children: t?.list?.newEquipment ?? 'New Equipment'
              }}
              dialog={CreateEquipmentForm}
              dialogProps={{
                ssrTypes: initialTypes,
                ssrDepartments,
                onSuccess: handleCreateSuccess
              }}
            />
          </PermissionGate>
        </Box>
      </Box>

      {/* Filters */}
      <EquipmentFilters
        filters={filters}
        types={initialTypes}
        langValue={langValue}
        onFiltersChange={handleFiltersChange}
        onClearFilters={handleClearFilters}
      />

      {/* Table / Empty */}
      {data.length === 0 ? (
        <EmptyState
          hasFilters={hasFilters}
          t={t}
          onCreateSuccess={handleCreateSuccess}
          ssrTypes={initialTypes}
          ssrDepartments={ssrDepartments}
        />
      ) : (
        <EquipmentTable
          data={data}
          loading={false}
          error={null}
          pagination={{ pageIndex: page, pageSize }}
          totalCount={totalRows}
          langValue={langValue}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}

      {/* Edit form */}
      {editTarget && (
        <CreateEquipmentForm
          open={!!editTarget}
          onClose={() => setEditTarget(null)}
          onSuccess={handleEditSuccess}
          ssrTypes={initialTypes}
          ssrDepartments={ssrDepartments}
          editTarget={editTarget}
        />
      )}

      {/* Delete confirmation */}
      <Dialog open={!!deleteTarget} onClose={() => !deleting && setDeleteTarget(null)} maxWidth='xs' fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {t?.common?.delete ?? 'Delete Equipment'}
        </DialogTitle>
        <DialogContent>
          <Typography variant='body2' color='text.secondary'>
            {`Are you sure you want to delete "${deleteTarget ? (isAr ? deleteTarget.nameAr : deleteTarget.name) : ''}"? This action cannot be undone.`}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={() => setDeleteTarget(null)} disabled={deleting} color='inherit'>
            {t?.common?.cancel ?? 'Cancel'}
          </Button>
          <PermissionGate permission={PERMISSIONS.EQUIPMENT.DELETE}>
            <Button
              onClick={handleDeleteConfirm}
              variant='contained'
              color='error'
              disabled={deleting}
              startIcon={deleting ? <CircularProgress size={16} color='inherit' /> : undefined}
            >
              {deleting ? (t?.common?.deleting ?? 'Deleting...') : (t?.common?.delete ?? 'Delete')}
            </Button>
          </PermissionGate>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar(s => ({ ...s, open: false }))}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default EquipmentList
