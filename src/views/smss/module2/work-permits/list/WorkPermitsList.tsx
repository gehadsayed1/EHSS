'use client'

import { useState, useCallback, useRef } from 'react'

import { useParams, useRouter } from 'next/navigation'

import {
  Box, Typography, Button, Alert, Snackbar, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions, CircularProgress
} from '@mui/material'
import { FileKey } from 'lucide-react'

import WorkPermitFiltersComponent from '../components/WorkPermitFilters'
import WorkPermitTable from '../components/WorkPermitTable'
import CreateWorkPermitForm from '../create/CreateWorkPermitForm'
import EditWorkPermitDialog from '../detail/EditWorkPermitDialog'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { deleteWorkPermitAction } from '@/server/actions/workPermitActions'
import { getPermitById, getPermits } from '@/services/operations-safety-services/workPermits'
import type {
  WorkPermitListItem,
  WorkPermitDetail,
  WorkPermitListResponse,
  WorkPermitTemplate
} from '@/services/operations-safety-services/workPermits'
import type { User } from '@/services/usersService'
import type { Site } from '@/services/sitesService'
import type { Department } from '@/server/queries/lookupQueries'
import { parsePage, parsePageSize, DEFAULT_PAGE_SIZE, toUrlPage } from '@/lib/pagination'
import type { PermitFilters } from '../components/WorkPermitFilters'
import { useWorkPermitTranslations } from '@/hooks/useWorkPermitTranslations'
import ExportButton from '@/components/shared/ExportButton'
import { permitExportColumns } from '@/utils/exportColumns'

const EmptyState = ({
  hasFilters,
  ssrTemplates,
  ssrUsers,
  ssrSites,
  ssrDepartments,
  ssrSafetyOfficerUsers,
  ssrSafetyManagerUsers,
  t,
  onCreateSuccess
}: {
  hasFilters: boolean
  ssrTemplates: WorkPermitTemplate[]
  ssrUsers: User[]
  ssrSites: Site[]
  ssrDepartments: Department[]
  ssrSafetyOfficerUsers: User[]
  ssrSafetyManagerUsers: User[]
  t: ReturnType<typeof useWorkPermitTranslations>
  onCreateSuccess: () => void
}) => (
  <Box sx={{ border: '2px dashed', borderColor: 'divider', borderRadius: '14px', textAlign: 'center', py: 10, px: 3 }}>
    <Box sx={{ width: 64, height: 64, borderRadius: '50%', bgcolor: 'warning.lighter', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
      <i className='ri-file-check-line' style={{ fontSize: 32, color: 'var(--mui-palette-warning-main)', opacity: 0.6 }} />
    </Box>
    <Typography variant='h6' fontWeight={600} color='text.secondary' sx={{ mb: 1 }}>
      {hasFilters ? (t?.list?.empty?.noResults ?? 'No Results Found') : (t?.list?.empty?.noPermits ?? 'No Work Permits')}
    </Typography>
    <Typography variant='body2' color='text.disabled' sx={{ mb: 3, maxWidth: 340, mx: 'auto' }}>
      {hasFilters ? (t?.list?.empty?.noResultsHint ?? 'Try adjusting your filters') : (t?.list?.empty?.noPermitsHint ?? 'Create your first work permit to get started')}
    </Typography>
    {!hasFilters && (
      <PermissionGate permission={PERMISSIONS.PERMITS.CREATE}>
        <OpenDialogOnElementClick
          element={Button}
          elementProps={{
            variant: 'contained',
            color: 'warning',
            startIcon: <i className='ri-add-line' />,
            children: t?.list?.empty?.createFirst ?? 'Create New Permit'
          }}
          dialog={CreateWorkPermitForm}
          dialogProps={{ ssrTemplates, ssrUsers, ssrSites, ssrDepartments, ssrSafetyOfficerUsers, ssrSafetyManagerUsers, onSuccess: onCreateSuccess }}
        />
      </PermissionGate>
    )}
  </Box>
)

type Props = {
  initialPermits: WorkPermitListResponse | undefined
  initialTemplates: WorkPermitTemplate[]
  ssrUsers?: User[]
  ssrSites?: Site[]
  ssrDepartments?: Department[]
  ssrSafetyOfficerUsers?: User[]
  ssrSafetyManagerUsers?: User[]
}

const WorkPermitsList = ({ initialPermits, initialTemplates, ssrUsers = [], ssrSites = [], ssrDepartments = [], ssrSafetyOfficerUsers = [], ssrSafetyManagerUsers = [] }: Props) => {
  const router = useRouter()
  const { lang } = useParams()
  const langValue = (Array.isArray(lang) ? lang[0] : lang) || 'en'
  const isAr = langValue === 'ar'
  const t = useWorkPermitTranslations()

  const data: WorkPermitListItem[] = initialPermits?.items ?? []
  const totalRows = initialPermits?.totalCount ?? 0

  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)

  const [filters, setFilters] = useState<PermitFilters>(() => {
    if (typeof window === 'undefined') return { searchTerm: '', status: '', executorId: '', from: '', to: '' }
    const p = new URLSearchParams(window.location.search)

    
return {
      searchTerm: p.get('SearchTerm') || '',
      status: p.get('status') || '',
      executorId: p.get('executorId') || '',
      from: p.get('from') || '',
      to: p.get('to') || ''
    }
  })

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false, message: '', severity: 'success'
  })

  const debounceTimer = useRef<NodeJS.Timeout | null>(null)
  const routerRef = useRef(router)

  routerRef.current = router

  const showSnackbar = useCallback(
    (message: string, severity: 'success' | 'error') => setSnackbar({ open: true, message, severity }),
    []
  )

  const syncUrl = useCallback(
    (newFilters: PermitFilters, newPage: number, newPageSize: number) => {
      if (typeof window === 'undefined') return
      const p = new URLSearchParams()

      if (newFilters.searchTerm) p.set('SearchTerm', newFilters.searchTerm)
      if (newFilters.status) p.set('status', newFilters.status)
      if (newFilters.executorId) p.set('executorId', newFilters.executorId)
      if (newFilters.from) p.set('from', newFilters.from)
      if (newFilters.to) p.set('to', newFilters.to)
      if (newPage > 0) p.set('page', String(toUrlPage(newPage)))
      if (newPageSize !== DEFAULT_PAGE_SIZE) p.set('pageSize', String(newPageSize))
      const newUrl = `?${p.toString()}`

      if (newUrl !== window.location.search) routerRef.current.replace(newUrl, { scroll: false })
    },
    []
  )

  const handleFiltersChange = useCallback(
    (newFilters: PermitFilters) => {
      setFilters(newFilters)
      setPage(0)
      if (debounceTimer.current) clearTimeout(debounceTimer.current)
      debounceTimer.current = setTimeout(() => syncUrl(newFilters, 0, pageSize), 400)
    },
    [pageSize, syncUrl]
  )

  const handleClearFilters = useCallback(() => {
    const empty: PermitFilters = { searchTerm: '', status: '', executorId: '', from: '', to: '' }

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

  const [deleteTarget, setDeleteTarget] = useState<WorkPermitListItem | null>(null)
  const [deleteSubmitting, setDeleteSubmitting] = useState(false)

  const [editPermitData, setEditPermitData] = useState<WorkPermitDetail | null>(null)
  const [editDialogOpen, setEditDialogOpen] = useState(false)

  const handleCreateSuccess = useCallback(() => {
    showSnackbar(t?.list?.snackbar?.createSuccess ?? 'Permit created successfully', 'success')
    routerRef.current.refresh()
  }, [showSnackbar, t?.list?.snackbar])

  const handleEdit = useCallback(async (permit: WorkPermitListItem) => {
    try {
      const fullPermit = await getPermitById(permit.id)

      setEditPermitData(fullPermit)
      setEditDialogOpen(true)
    } catch {
      showSnackbar('Failed to load permit details', 'error')
    }
  }, [showSnackbar])

  const handleEditSuccess = useCallback(() => {
    showSnackbar('Permit updated successfully', 'success')
    setEditDialogOpen(false)
    setEditPermitData(null)
    routerRef.current.refresh()
  }, [showSnackbar])

  const handleEditClose = useCallback(() => {
    setEditDialogOpen(false)
    setEditPermitData(null)
  }, [])

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget) return
    setDeleteSubmitting(true)

    try {
      const result = await deleteWorkPermitAction(deleteTarget.id)

      if (!result.success) {
        showSnackbar(result.error || 'Failed to delete permit', 'error')
        
return
      }

      setDeleteTarget(null)
      showSnackbar(t?.list?.snackbar?.deleteSuccess ?? 'Permit deleted successfully', 'success')
      routerRef.current.refresh()
    } catch {
      showSnackbar('An unexpected error occurred', 'error')
    } finally {
      setDeleteSubmitting(false)
    }
  }, [deleteTarget, showSnackbar, t?.list?.snackbar])

  const hasFilters = !!(filters.searchTerm || filters.status || filters.executorId || filters.from || filters.to)

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 0.5 }}>
            <Box sx={{ width: 36, height: 36, borderRadius: '10px', bgcolor: 'warning.lighter', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <FileKey style={{ width: 18, height: 18, color: 'var(--mui-palette-warning-main)' }} />
            </Box>
            <Typography variant='h5' fontWeight={700}>
              {t?.list?.title ?? 'Work Permits'}
            </Typography>
          </Box>
          <Typography variant='body2' color='text.secondary' sx={{ ml: 6.25 }}>
            {t?.list?.subtitle ?? 'Manage work permits'}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          <Tooltip title={t?.list?.templates ?? 'Templates'}>
            <Button
              component='a'
              href={`/${langValue}/work-permits/templates`}
              variant='outlined'
              color='inherit'
              size='small'
              startIcon={<i className='ri-file-list-3-line' />}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                borderRadius: '10px',
                height: 36,
                px: 2,
                borderColor: 'divider',
                color: 'text.secondary',
                '&:hover': { borderColor: 'warning.main', color: 'warning.main', bgcolor: 'warning.lighter' }
              }}
            >
              {t?.list?.templates ?? 'Templates'}
            </Button>
          </Tooltip>

          <Tooltip title={t?.list?.types ?? 'Types'}>
            <Button
              component='a'
              href={`/${langValue}/work-permits/types`}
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
                '&:hover': { borderColor: 'warning.main', color: 'warning.main', bgcolor: 'warning.lighter' }
              }}
            >
              {t?.list?.types ?? 'Types'}
            </Button>
          </Tooltip>

          <ExportButton
            fetcher={async () => {
              const response = await getPermits({ Page: 1, PageSize: 10000 })
              return response.items || []
            }}
            columns={permitExportColumns}
            filename='work-permits'
            sheetName='Work Permits'
            langValue={langValue}
            permission={PERMISSIONS.EXPORT.ANY}
          />
          <PermissionGate permission={PERMISSIONS.PERMITS.CREATE}>
            <OpenDialogOnElementClick
              element={Button}
              elementProps={{
                variant: 'contained',
                color: 'warning',
                startIcon: <i className='ri-add-line' />,
                sx: { textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 40, px: 2.5 },
                children: t?.list?.newPermit ?? 'New Permit'
              }}
              dialog={CreateWorkPermitForm}
              dialogProps={{ ssrTemplates: initialTemplates, ssrUsers, ssrSites, ssrDepartments, ssrSafetyOfficerUsers, ssrSafetyManagerUsers, onSuccess: handleCreateSuccess }}
            />
          </PermissionGate>
        </Box>
      </Box>

      <WorkPermitFiltersComponent
        filters={filters}
        onFiltersChange={handleFiltersChange}
        onClearFilters={handleClearFilters}
        users={ssrUsers}
      />

      {data.length === 0 ? (
        <EmptyState
          hasFilters={hasFilters}
          ssrTemplates={initialTemplates}
          ssrUsers={ssrUsers}
          ssrSites={ssrSites}
          ssrDepartments={ssrDepartments}
          ssrSafetyOfficerUsers={ssrSafetyOfficerUsers}
          ssrSafetyManagerUsers={ssrSafetyManagerUsers}
          t={t}
          onCreateSuccess={handleCreateSuccess}
        />
      ) : (
        <WorkPermitTable
          data={data}
          loading={false}
          error={null}
          pagination={{ pageIndex: page, pageSize }}
          totalCount={totalRows}
          langValue={langValue}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          onEdit={handleEdit}
          onDelete={setDeleteTarget}
          ssrSites={ssrSites}
          ssrDepartments={ssrDepartments}
        />
      )}

      {editPermitData && (
        <EditWorkPermitDialog
          open={editDialogOpen}
          setOpen={v => { setEditDialogOpen(v); if (!v) setEditPermitData(null) }}
          permit={editPermitData}
          onSuccess={handleEditSuccess}
        />
      )}

      <Dialog open={deleteTarget !== null} onClose={() => !deleteSubmitting && setDeleteTarget(null)} maxWidth='xs' fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>{t?.common?.delete ?? 'Delete Permit'}</DialogTitle>
        <DialogContent>
          <Typography variant='body2'>
            {isAr
              ? `هل أنت متأكد من حذف التصريح ${deleteTarget?.permitNumber ?? ''}?`
              : `Are you sure you want to delete permit ${deleteTarget?.permitNumber ?? ''}?`
            }
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button variant='outlined' onClick={() => setDeleteTarget(null)} disabled={deleteSubmitting} sx={{ borderRadius: '10px', fontWeight: 600, textTransform: 'none' }}>
            {isAr ? 'إلغاء' : 'Cancel'}
          </Button>
          <PermissionGate permission={PERMISSIONS.PERMITS.DELETE}>
            <Button variant='contained' color='error' onClick={handleDeleteConfirm} disabled={deleteSubmitting} startIcon={deleteSubmitting ? <CircularProgress size={14} color='inherit' /> : undefined} sx={{ borderRadius: '10px', fontWeight: 600, textTransform: 'none' }}>
              {deleteSubmitting ? (isAr ? 'جاري الحذف...' : 'Deleting...') : (isAr ? 'حذف' : 'Delete')}
            </Button>
          </PermissionGate>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert onClose={() => setSnackbar(s => ({ ...s, open: false }))} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default WorkPermitsList
