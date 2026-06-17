'use client'

import { useState, useEffect } from 'react'

import { useParams, useRouter } from 'next/navigation'

import { Typography, Box, Button, Alert, Snackbar, CircularProgress } from '@mui/material'
import { ClipboardCheck } from 'lucide-react'

import { toast } from 'react-hot-toast'

import type {
  AuditListItemDTO,
  AuditTemplateListItemDTO,
  AuditType,
  UserType
} from '@/services/operations-safety-services/audits/types'
import type { Department } from '@/server/queries/lookupQueries'
import {
  deleteAudit,
  getAuditTemplatesAll,
  getAuditTypes,
  exportAuditsToExcel
} from '@/services/operations-safety-services/audits'
import { useDictionary } from '@/contexts/DictionaryContext'
import { getDepartments } from '@/services/departmentService'
import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import { useAudits } from '@/hooks/useAudits'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import AuditTableFilters from './AuditTableFilters'
import AuditTable from './AuditTable'
import AuditForm from './components/AuditForm'
import CreateFromTemplateDialog from './components/CreateFromTemplateDialog'
import DeleteConfirmDialog from '@/components/dialogs/DeleteConfirmDialog'

const AuditsListTable = () => {
  const params = useParams()
  const router = useRouter()
  const { lang } = params
  const langValue = (Array.isArray(lang) ? lang[0] : lang) || 'en'
  const isAr = langValue === 'ar'
  const t = useAuditTranslations()

  const { data, loading, error, meta, params: auditParams, updateParams, refetch } = useAudits()

  const [auditors, setAuditors] = useState<UserType[]>([])
  const [auditTypes, setAuditTypes] = useState<AuditType[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [templates, setTemplates] = useState<AuditTemplateListItemDTO[]>([])
  const [exportingExcel, setExportingExcel] = useState(false)
  const dictionary = useDictionary()

  const [globalFilter, setGlobalFilter] = useState('')
  const [filters, setFilters] = useState({ status: '', typeId: '', from: '', to: '' })

  const [openDeleteDialog, setOpenDeleteDialog] = useState(false)
  const [auditToDelete, setAuditToDelete] = useState<{ id: string; number: string } | null>(null)
  const [deleting, setDeleting] = useState(false)

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const [openFormDialog, setOpenFormDialog] = useState(false)
  const [openTemplateDialog, setOpenTemplateDialog] = useState(false)
  const [selectedAuditId, setSelectedAuditId] = useState<string | null>(null)

  useEffect(() => {
    getAuditTypes()
      .then(items => setAuditTypes(items || []))
      .catch(() => setAuditTypes([]))

    getDepartments()
      .then(items => setDepartments(items || []))
      .catch(() => setDepartments([]))

    getAuditTemplatesAll()
      .then(items => setTemplates(items || []))
      .catch(() => setTemplates([]))
  }, [])

  const showSnackbar = (message: string, severity: 'success' | 'error') =>
    setSnackbar({ open: true, message, severity })

  const handleGlobalFilterChange = (val: string) => {
    if (val === globalFilter) return
    setGlobalFilter(val)
    updateParams({ SearchTerm: val || undefined, Page: 1 })
  }

  const handleFiltersChange = (newFilters: Partial<typeof filters>) => {
    const updated = { ...filters, ...newFilters }

    setFilters(updated)
    updateParams({
      status: updated.status || undefined,
      typeId: updated.typeId || undefined,
      from: updated.from || undefined,
      to: updated.to || undefined,
      Page: 1
    })
  }

  const handlePageChange = (newPage: number) => {
    updateParams({ Page: newPage + 1 })
  }

  const handlePageSizeChange = (size: number) => {
    updateParams({ PageSize: size, Page: 1 })
  }

  const handleAddAudit = () => {
    setOpenTemplateDialog(true)
  }

  const handleViewAudit = (audit: AuditListItemDTO) => {
    router.push(`/${langValue}/operations-safety/audits/${audit.id}`)
  }

  const handleEditAudit = (audit: AuditListItemDTO) => {
    setSelectedAuditId(audit.id)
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
      refetch()
    } catch {
      showSnackbar(t?.common?.deleteFailed || 'Failed to delete audit', 'error')
    } finally {
      setDeleting(false)
      setOpenDeleteDialog(false)
    }
  }

  const handleExportExcel = async () => {
    try {
      setExportingExcel(true)

      const exportParams = {
        SearchTerm: auditParams.SearchTerm,
        status: filters.status,
        typeId: filters.typeId,
        from: filters.from,
        to: filters.to,
        SortBy: auditParams.SortBy,
        SortOrder: auditParams.SortOrder
      }

      await exportAuditsToExcel(exportParams)
      toast.success(dictionary['shared']?.ExportSuccess || 'Exported successfully')
    } catch (err) {
      toast.error(dictionary['shared']?.ExportError || 'Failed to export')
    } finally {
      setExportingExcel(false)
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
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <PermissionGate permission={PERMISSIONS.AUDITS.VIEW}>
            <Button
              variant='outlined'
              color='secondary'
              startIcon={exportingExcel ? <CircularProgress size={20} /> : <i className='ri-file-excel-line' />}
              disabled={exportingExcel || loading}
              sx={{ borderRadius: '10px' }}
              onClick={handleExportExcel}
              suppressHydrationWarning
            >
              {dictionary['shared']?.Export || 'Export'}
            </Button>
          </PermissionGate>
          <PermissionGate permission={PERMISSIONS.AUDITS.CREATE}>
            <Button
              variant='contained'
              startIcon={<i className='ri-add-line' />}
              sx={{ borderRadius: '10px' }}
              onClick={handleAddAudit}
              suppressHydrationWarning
            >
              {isAr ? 'إنشاء من قالب' : 'Create from Template'}
            </Button>
          </PermissionGate>
        </Box>
      </Box>

      <AuditTableFilters
        showFilters={true}
        globalFilter={globalFilter}
        statusFilter={filters.status}
        typeIdFilter={filters.typeId}
        fromDate={filters.from}
        toDate={filters.to}
        auditTypes={auditTypes}
        langValue={langValue}
        onGlobalFilterChange={handleGlobalFilterChange}
        onStatusFilterChange={val => handleFiltersChange({ status: val })}
        onTypeFilterChange={val => handleFiltersChange({ typeId: val })}
        onFromDateChange={val => handleFiltersChange({ from: val })}
        onToDateChange={val => handleFiltersChange({ to: val })}
        onClearFilters={() => {
          setFilters({ status: '', typeId: '', from: '', to: '' })
          setGlobalFilter('')
          updateParams({
            status: undefined,
            typeId: undefined,
            from: undefined,
            to: undefined,
            SearchTerm: undefined,
            Page: 1
          })
        }}
      />

      <AuditTable
        data={data}
        loading={loading}
        error={error}
        pagination={{ pageIndex: meta.page - 1, pageSize: meta.pageSize }}
        totalCount={meta.totalCount}
        langValue={langValue}
        onView={handleViewAudit}
        onEdit={handleEditAudit}
        onDelete={handleDelete}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
      />

      {/* Edit-only form dialog */}
      <PermissionGate permission={PERMISSIONS.AUDITS.EDIT}>
        <AuditForm
          open={openFormDialog}
          setOpen={setOpenFormDialog}
          auditId={selectedAuditId}
          onSuccess={refetch}
        />
      </PermissionGate>

      {/* Create from Template dialog (Template-First architecture) */}
      <CreateFromTemplateDialog
        open={openTemplateDialog}
        setOpen={setOpenTemplateDialog}
        templates={templates}
        onSuccess={refetch}
      />

      <PermissionGate permission={PERMISSIONS.AUDITS.DELETE}>
        <DeleteConfirmDialog
          open={openDeleteDialog}
          itemName={auditToDelete?.number || ''}
          deleting={deleting}
          onClose={() => setOpenDeleteDialog(false)}
          onConfirm={confirmDelete}
        />
      </PermissionGate>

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
