'use client'

import { useState, useCallback } from 'react'

import { useParams, useRouter } from 'next/navigation'

import { Typography, Box, Button, Alert, Snackbar } from '@mui/material'
import { ClipboardCheck } from 'lucide-react'

import type {
  AuditListResponse,
  UserType,
  AuditListItemDTO,
  AuditTemplateListItemDTO
} from '@/services/operations-safety-services/audits/types'
import type { Department } from '@/server/queries/lookupQueries'
import { deleteAudit } from '@/services/operations-safety-services/audits'
import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import AuditTableFilters from './AuditTableFilters'
import AuditTable from './AuditTable'
import AuditFormDialog from './AuditFormDialog'
import DeleteConfirmDialog from '@/components/dialogs/DeleteConfirmDialog'
import { DEFAULT_PAGE_SIZE, toUrlPage } from '@/lib/pagination'

interface AuditsListTableProps {
  initialData?: AuditListResponse
  auditors?: UserType[]
  departments?: Department[]
  templates?: AuditTemplateListItemDTO[]
}

const AuditsListTable = ({ initialData, auditors = [], departments = [], templates = [] }: AuditsListTableProps) => {
  const router = useRouter()
  const params = useParams()
  const { lang } = params
  const langValue = (Array.isArray(lang) ? lang[0] : lang) || 'en'
  const t = useAuditTranslations()

  // State
  const [loading] = useState(false)
  const [page, setPage] = useState(initialData?.page || 0)
  const [pageSize, setPageSize] = useState(initialData?.pageSize || DEFAULT_PAGE_SIZE)
  const [globalFilter, setGlobalFilter] = useState('')
  const [filters, setFilters] = useState({ status: '', auditorId: '', from: '', to: '' })

  const [openDeleteDialog, setOpenDeleteDialog] = useState(false)
  const [auditToDelete, setAuditToDelete] = useState<{ id: string; number: string } | null>(null)
  const [deleting, setDeleting] = useState(false)

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const [openFormDialog, setOpenFormDialog] = useState(false)
  const [selectedAudit, setSelectedAudit] = useState<AuditListItemDTO | null>(null)

  const showSnackbar = (message: string, severity: 'success' | 'error') =>
    setSnackbar({ open: true, message, severity })

  // Handlers
  const updateUrl = useCallback(
    (newParams: any) => {
      const searchParams = new URLSearchParams(window.location.search)

      Object.entries(newParams).forEach(([key, value]) => {
        if (value) searchParams.set(key, String(value))
        else searchParams.delete(key)
      })
      router.replace(`?${searchParams.toString()}`, { scroll: false })
    },
    [router]
  )

  const handleGlobalFilterChange = (val: string) => {
    setGlobalFilter(val)
    updateUrl({ SearchTerm: val, page: 1 })
  }

  const handleFiltersChange = (newFilters: any) => {
    const updated = { ...filters, ...newFilters }

    setFilters(updated)
    updateUrl({ ...updated, page: 1 })
  }

  const handlePageChange = (newPage: number) => {
    setPage(newPage)
    updateUrl({ page: toUrlPage(newPage) })
  }

  const handlePageSizeChange = (size: number) => {
    setPageSize(size)
    updateUrl({ pageSize: size, page: 1 })
  }

  const handleAddAudit = () => {
    setSelectedAudit(null)
    setOpenFormDialog(true)
  }

  const handleEditAudit = (audit: AuditListItemDTO) => {
    setSelectedAudit(audit)
    setOpenFormDialog(true)
  }

  const handleDelete = (id: string, number: string) => {
    setAuditToDelete({ id, number })
    setOpenDeleteDialog(true)
  }

  const confirmDelete = async () => {
    if (!auditToDelete) return
    setDeleting(true)

    try {
      await deleteAudit(auditToDelete.id)
      showSnackbar(t?.common?.deleteSuccess || 'Audit deleted successfully', 'success')
      router.refresh()
    } catch {
      showSnackbar(t?.common?.deleteFailed || 'Failed to delete audit', 'error')
    } finally {
      setDeleting(false)
      setOpenDeleteDialog(false)
    }
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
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
                justifyContent: 'center'
              }}
            >
              <ClipboardCheck style={{ width: 18, height: 18, color: 'var(--mui-palette-primary-main)' }} />
            </Box>
            <Typography variant='h5' fontWeight={700}>
              {t?.table?.title || 'Audits'}
            </Typography>
          </Box>
          <Typography variant='body2' color='text.secondary' sx={{ ml: 6.25 }}>
            Manage and track safety audits
          </Typography>
        </Box>
        <Button
          variant='contained'
          startIcon={<i className='ri-add-line' />}
          sx={{ borderRadius: '10px' }}
          onClick={handleAddAudit}
        >
          {t?.table?.addNew || 'Add New Audit'}
        </Button>
      </Box>

      <AuditTableFilters
        showFilters={true}
        globalFilter={globalFilter}
        statusFilter={filters.status}
        auditorIdFilter={filters.auditorId}
        fromDate={filters.from}
        toDate={filters.to}
        auditors={auditors}
        langValue={langValue}
        onGlobalFilterChange={handleGlobalFilterChange}
        onStatusFilterChange={val => handleFiltersChange({ status: val })}
        onAuditorFilterChange={val => handleFiltersChange({ auditorId: val })}
        onFromDateChange={val => handleFiltersChange({ from: val })}
        onToDateChange={val => handleFiltersChange({ to: val })}
        onClearFilters={() => handleFiltersChange({ status: '', auditorId: '', from: '', to: '' })}
      />

      <AuditTable
        data={initialData?.items || []}
        loading={loading}
        error={null}
        pagination={{ pageIndex: page, pageSize }}
        totalCount={initialData?.totalCount || 0}
        langValue={langValue}
        onView={audit => console.log('View', audit)}
        onEdit={handleEditAudit}
        onDelete={handleDelete}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
      />

      <AuditFormDialog
        open={openFormDialog}
        onClose={() => setOpenFormDialog(false)}
        selectedAudit={selectedAudit}
        auditors={auditors}
        departments={departments}
        templates={templates}
      />

      <DeleteConfirmDialog
        open={openDeleteDialog}
        itemName={auditToDelete?.number || ''}
        deleting={deleting}
        onClose={() => setOpenDeleteDialog(false)}
        onConfirm={confirmDelete}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default AuditsListTable
