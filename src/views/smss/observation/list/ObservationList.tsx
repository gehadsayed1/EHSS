'use client'

import { useState, useCallback, useRef } from 'react'

import { useParams, useRouter } from 'next/navigation'

import {
  Box, Typography, Button, Alert, Snackbar,
  Dialog, DialogTitle, DialogContent, DialogActions, CircularProgress
} from '@mui/material'
import { Eye } from 'lucide-react'

import ObservationFiltersComponent from './ObservationFilters'
import ObservationTable from './ObservationTable'
import ObservationCreateForm from '../forms/ObservationCreateForm'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import { deleteObservationAction } from '@/server/actions/observationActions'
import type { ObservationListItemDTO, ObservationListResponse } from '@/server/queries/observationQueries'
import type { Department } from '@/server/queries/lookupQueries'
import type { Site } from '@/services/sitesService'
import type { User } from '@/services/usersService'
import { DEFAULT_PAGE_SIZE, toUrlPage } from '@/lib/pagination'
import type { ObservationFilters } from './ObservationFilters'
import { useObservationTranslations } from '@/hooks/useObservationTranslations'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import ExportButton from '@/components/shared/ExportButton'
import { observationExportColumns } from '@/utils/exportColumns'

const EmptyState = ({
  hasFilters, ssrDepartments, ssrSites, t, onCreateSuccess
}: {
  hasFilters: boolean
  ssrDepartments: Department[]
  ssrSites: Site[]
  t: ReturnType<typeof useObservationTranslations>
  onCreateSuccess: () => void
}) => (
  <Box sx={{ border: '2px dashed', borderColor: 'divider', borderRadius: '14px', textAlign: 'center', py: 10, px: 3 }}>
    <Box sx={{ width: 64, height: 64, borderRadius: '50%', bgcolor: 'info.lighter', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
      <i className='ri-eye-line' style={{ fontSize: 32, color: 'var(--mui-palette-info-main)', opacity: 0.6 }} />
    </Box>
    <Typography variant='h6' fontWeight={600} color='text.secondary' sx={{ mb: 1 }}>
      {hasFilters ? (t?.list?.empty?.noResults ?? 'No Results Found') : (t?.list?.empty?.noObservations ?? 'No Observations Yet')}
    </Typography>
    <Typography variant='body2' color='text.disabled' sx={{ mb: 3, maxWidth: 340, mx: 'auto' }}>
      {hasFilters ? (t?.list?.empty?.noResultsHint ?? 'Try adjusting your filters') : (t?.list?.empty?.noObservationsHint ?? 'Employees have not submitted any observations yet')}
    </Typography>
    {!hasFilters && (
      <OpenDialogOnElementClick
        element={Button}
        elementProps={{
          variant: 'contained', color: 'info',
          startIcon: <i className='ri-add-line' />,
          children: t?.list?.empty?.createFirst ?? 'Create New Observation'
        }}
        dialog={ObservationCreateForm}
        dialogProps={{ ssrDepartments, ssrSites, onSuccess: onCreateSuccess }}
      />
    )}
  </Box>
)

type Props = {
  initialObservations: ObservationListResponse | undefined
  ssrDepartments?: Department[]
  ssrSites?: Site[]
  ssrUsers?: User[]
}

const ObservationList = ({ initialObservations, ssrDepartments = [], ssrSites = [], ssrUsers = [] }: Props) => {
  const router = useRouter()
  const { lang } = useParams()
  const langValue = (Array.isArray(lang) ? lang[0] : lang) || 'en'
  const isAr = langValue === 'ar'
  const t = useObservationTranslations()

  const data: ObservationListItemDTO[] = initialObservations?.items ?? []
  const totalRows = initialObservations?.totalCount ?? 0

  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)

  const [filters, setFilters] = useState<ObservationFilters>(() => {
    if (typeof window === 'undefined') return { searchTerm: '', status: '', type: '', assignedToId: '', from: '', to: '' }
    const p = new URLSearchParams(window.location.search)

    
return {
      searchTerm: p.get('SearchTerm') || '',
      status: p.get('status') || '',
      type: p.get('type') || '',
      assignedToId: p.get('assignedToId') || '',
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

  const showSnackbar = useCallback((message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity })
  }, [])

  const syncUrl = useCallback((newFilters: ObservationFilters, newPage: number, newPageSize: number) => {
    if (typeof window === 'undefined') return
    const p = new URLSearchParams()

    if (newFilters.searchTerm) p.set('SearchTerm', newFilters.searchTerm)
    if (newFilters.status) p.set('status', newFilters.status)
    if (newFilters.type) p.set('type', newFilters.type)
    if (newFilters.assignedToId) p.set('assignedToId', newFilters.assignedToId)
    if (newFilters.from) p.set('from', newFilters.from)
    if (newFilters.to) p.set('to', newFilters.to)
    if (newPage > 0) p.set('page', String(toUrlPage(newPage)))
    if (newPageSize !== DEFAULT_PAGE_SIZE) p.set('pageSize', String(newPageSize))
    const newUrl = `?${p.toString()}`

    if (newUrl !== window.location.search) routerRef.current.replace(newUrl, { scroll: false })
  }, [])

  const handleFiltersChange = useCallback((newFilters: ObservationFilters) => {
    setFilters(newFilters)
    setPage(0)
    if (debounceTimer.current) clearTimeout(debounceTimer.current)
    debounceTimer.current = setTimeout(() => syncUrl(newFilters, 0, pageSize), 400)
  }, [pageSize, syncUrl])

  const handleClearFilters = useCallback(() => {
    const empty: ObservationFilters = { searchTerm: '', status: '', type: '', assignedToId: '', from: '', to: '' }

    setFilters(empty)
    setPage(0)
    syncUrl(empty, 0, pageSize)
  }, [pageSize, syncUrl])

  const handlePageChange = useCallback((newPage: number) => {
    setPage(newPage)
    syncUrl(filters, newPage, pageSize)
  }, [filters, pageSize, syncUrl])

  const handlePageSizeChange = useCallback((newSize: number) => {
    setPageSize(newSize)
    setPage(0)
    syncUrl(filters, 0, newSize)
  }, [filters, syncUrl])

  const [deleteTarget, setDeleteTarget] = useState<ObservationListItemDTO | null>(null)
  const [deleteSubmitting, setDeleteSubmitting] = useState(false)

  const handleCreateSuccess = useCallback(() => {
    showSnackbar(t?.list?.snackbar?.createSuccess ?? 'Observation created successfully', 'success')
    routerRef.current.refresh()
  }, [showSnackbar, t?.list?.snackbar])

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget) return
    setDeleteSubmitting(true)

    try {
      const result = await deleteObservationAction(deleteTarget.id)

      if (!result.success) {
        showSnackbar(result.error || 'Failed to delete observation', 'error')
        
return
      }

      setDeleteTarget(null)
      showSnackbar(t?.list?.snackbar?.deleteSuccess ?? 'Observation deleted successfully', 'success')
      routerRef.current.refresh()
    } catch {
      showSnackbar('An unexpected error occurred', 'error')
    } finally {
      setDeleteSubmitting(false)
    }
  }, [deleteTarget, showSnackbar, t?.list?.snackbar])

  const hasFilters = !!(filters.searchTerm || filters.status || filters.type || filters.from || filters.to)

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 0.5 }}>
            <Box sx={{ width: 36, height: 36, borderRadius: '10px', bgcolor: 'info.lighter', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Eye style={{ width: 18, height: 18, color: 'var(--mui-palette-info-main)' }} />
            </Box>
            <Typography variant='h5' fontWeight={700}>
              {t?.list?.title ?? 'Employee Observations'}
            </Typography>
          </Box>
          <Typography variant='body2' color='text.secondary' sx={{ ml: 6.25 }}>
            {t?.list?.subtitle ?? 'Manage safety observations, reports, and feedback from employees'}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          <ExportButton
            fetcher={async () => {
              const { fetchObservationsPagedClient } = await import('@/services/observationService')
              const result = await fetchObservationsPagedClient({ Page: 1, PageSize: 10000 })
              return result.items || []
            }}
            columns={observationExportColumns}
            filename='observations'
            sheetName='Observations'
            rtl={isAr}
            permission={PERMISSIONS.EXPORT.ANY}
          />
          <PermissionGate permission={PERMISSIONS.OBSERVATIONS.CREATE}>
            <OpenDialogOnElementClick
              element={Button}
              elementProps={{
                variant: 'contained', color: 'info',
                startIcon: <i className='ri-add-line' />,
                sx: { textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 40, px: 2.5 },
                children: t?.list?.newObservation ?? 'New Observation'
              }}
              dialog={ObservationCreateForm}
              dialogProps={{ ssrDepartments, ssrSites, onSuccess: handleCreateSuccess }}
            />
          </PermissionGate>
        </Box>
      </Box>

      <ObservationFiltersComponent
        filters={filters}
        onFiltersChange={handleFiltersChange}
        onClearFilters={handleClearFilters}
        ssrUsers={ssrUsers}
      />

      {data.length === 0 ? (
        <EmptyState hasFilters={hasFilters} ssrDepartments={ssrDepartments} ssrSites={ssrSites} t={t} onCreateSuccess={handleCreateSuccess} />
      ) : (
        <ObservationTable
          data={data}
          loading={false}
          error={null}
          pagination={{ pageIndex: page, pageSize }}
          totalCount={totalRows}
          langValue={langValue}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          onDelete={setDeleteTarget}
        />
      )}

      {/* Delete Confirmation */}
      <PermissionGate permission={PERMISSIONS.OBSERVATIONS.VIEW}>
        <Dialog open={deleteTarget !== null} onClose={() => !deleteSubmitting && setDeleteTarget(null)} maxWidth='xs' fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>{t?.common?.delete ?? 'Delete Observation'}</DialogTitle>
        <DialogContent>
          <Typography variant='body2'>
            {isAr
              ? `هل أنت متأكد من حذف البلاغ ${deleteTarget?.observationNumber ?? ''}?`
              : `Are you sure you want to delete observation ${deleteTarget?.observationNumber ?? ''}?`
            }
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button variant='outlined' onClick={() => setDeleteTarget(null)} disabled={deleteSubmitting}
            sx={{ borderRadius: '10px', fontWeight: 600, textTransform: 'none' }}>
            {isAr ? 'إلغاء' : 'Cancel'}
          </Button>
          <Button variant='contained' color='error' onClick={handleDeleteConfirm} disabled={deleteSubmitting}
            startIcon={deleteSubmitting ? <CircularProgress size={14} color='inherit' /> : undefined}
            sx={{ borderRadius: '10px', fontWeight: 600, textTransform: 'none' }}>
            {deleteSubmitting ? (isAr ? 'جاري الحذف...' : 'Deleting...') : (isAr ? 'حذف' : 'Delete')}
          </Button>
        </DialogActions>
        </Dialog>
      </PermissionGate>

      <Snackbar open={snackbar.open} autoHideDuration={5000} onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
        <Alert onClose={() => setSnackbar(s => ({ ...s, open: false }))} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default ObservationList
