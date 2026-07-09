'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'

import { useParams } from 'next/navigation'

import { Box, Button, Chip, IconButton, Tooltip, Typography } from '@mui/material'
import { createColumnHelper, getCoreRowModel, useReactTable, type FilterFn } from '@tanstack/react-table'
import { Tag } from 'lucide-react'

import SharedTable from '@/components/table/SharedTable'
import DeleteConfirmDialog from '@/components/dialogs/DeleteConfirmDialog'
import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import { useDictionary } from '@/contexts/DictionaryContext'
import ExportButton from '@/components/shared/ExportButton'
import { auditTypeExportColumns } from '@/utils/exportColumns'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import type { AuditType } from '@/services/operations-safety-services/audits/types'
import { deleteAuditType, getAuditTypes } from '@/services/operations-safety-services/audits'
import { useToast } from '../../useToast'
import AuditTypeForm from './AuditTypeForm'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
}

const columnHelper = createColumnHelper<AuditType>()

const pickLocalizedName = (row: AuditType, isAr: boolean) =>
  isAr ? row.nameAr || row.name : row.name || row.nameAr

const pickLocalizedDescription = (row: AuditType, isAr: boolean) =>
  isAr ? row.descriptionAr || row.description : row.description || row.descriptionAr

const AuditTypesListTable = () => {
  const { lang } = useParams()
  const langValue = (Array.isArray(lang) ? lang[0] : lang) || 'en'
  const isAr = langValue === 'ar'
  const t = useAuditTranslations()
  const dictionary = useDictionary()
  const settingsT = (t as { settings?: { types?: Record<string, string> } })?.settings?.types || {}
  const { showToast, ToastElement } = useToast()

  const [data, setData] = useState<AuditType[]>([])
  const [loading, setLoading] = useState(true)
  const [openForm, setOpenForm] = useState(false)
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add')
  const [selectedType, setSelectedType] = useState<AuditType | null>(null)
  const [openDelete, setOpenDelete] = useState(false)
  const [typeToDelete, setTypeToDelete] = useState<AuditType | null>(null)
  const [deleting, setDeleting] = useState(false)

  const fetchTypes = useCallback(async () => {
    setLoading(true)

    try {
      const items = await getAuditTypes()

      setData(items || [])
    } catch {
      showToast(settingsT.loadFailed || (isAr ? 'فشل تحميل الأنواع' : 'Failed to load audit types'), 'error')
    } finally {
      setLoading(false)
    }
  }, [showToast, settingsT.loadFailed, isAr])

  useEffect(() => {
    fetchTypes()
  }, [fetchTypes])

  const openTypeDetails = useCallback((row: AuditType) => {
    setSelectedType(row)
    setFormMode('edit')
    setOpenForm(true)
  }, [])

  const columns = useMemo(
    () => [
      columnHelper.display({
        id: 'name',
        header: settingsT.name || (isAr ? 'الاسم' : 'Name'),
        cell: ({ row }) => (
          <Typography
            variant='body1'
            fontWeight={700}
            color='text.primary'
            dir={isAr ? 'rtl' : 'ltr'}
            sx={{ fontSize: '1.0625rem', lineHeight: 1.5 }}
          >
            {pickLocalizedName(row.original, isAr) || '—'}
          </Typography>
        ),
        meta: { sticky: 'left' }
      }),
      columnHelper.display({
        id: 'description',
        header: settingsT.description || (isAr ? 'الوصف' : 'Description'),
        cell: ({ row }) => (
          <Typography
            variant='body1'
            color='text.secondary'
            dir={isAr ? 'rtl' : 'ltr'}
            sx={{ fontSize: '1rem', maxWidth: 360, lineHeight: 1.5 }}
            noWrap
          >
            {pickLocalizedDescription(row.original, isAr) || '—'}
          </Typography>
        )
      }),
      columnHelper.accessor('displayOrder', {
        header: settingsT.displayOrder || (isAr ? 'الترتيب' : 'Order'),
        cell: info => (
          <Typography
            variant='body1'
            color='text.secondary'
            fontFamily='monospace'
            fontWeight={600}
            sx={{ fontSize: '1rem' }}
          >
            {info.getValue()}
          </Typography>
        )
      }),
      columnHelper.accessor('isActive', {
        header: settingsT.status || (isAr ? 'الحالة' : 'Status'),
        cell: info => (
          <Chip
            size='small'
            label={
              info.getValue()
                ? settingsT.active || (isAr ? 'نشط' : 'Active')
                : settingsT.inactive || (isAr ? 'غير نشط' : 'Inactive')
            }
            color={info.getValue() ? 'success' : 'default'}
            variant='outlined'
            sx={{ fontWeight: 600, fontSize: '0.9375rem', height: 28 }}
          />
        )
      }),
      columnHelper.display({
        id: 'actions',
        header: settingsT.actions || (isAr ? 'إجراءات' : 'Actions'),
        cell: info => {
          const row = info.row.original

          return (
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
              <PermissionGate permission={PERMISSIONS.AUDITS.TEMPLATES_MANAGE}>
                <Tooltip title={settingsT.edit || (isAr ? 'تعديل' : 'Edit')} arrow>
                  <IconButton
                    size='small'
                    sx={{ color: 'warning.main' }}
                    onClick={e => {
                      e.stopPropagation()
                      openTypeDetails(row)
                    }}
                  >
                    <i className='ri-edit-line' style={{ fontSize: 18 }} />
                  </IconButton>
                </Tooltip>
              </PermissionGate>
              <PermissionGate permission={PERMISSIONS.AUDITS.TEMPLATES_MANAGE}>
                <Tooltip title={settingsT.delete || (isAr ? 'حذف' : 'Delete')} arrow>
                  <IconButton
                    size='small'
                    sx={{ color: 'error.main' }}
                    onClick={e => {
                      e.stopPropagation()
                      setTypeToDelete(row)
                      setOpenDelete(true)
                    }}
                  >
                    <i className='ri-delete-bin-line' style={{ fontSize: 18 }} />
                  </IconButton>
                </Tooltip>
              </PermissionGate>
            </Box>
          )
        },
        meta: { sticky: 'right' }
      })
    ],
    [isAr, settingsT, openTypeDetails]
  )

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    filterFns: {
      fuzzy: () => true
    }
  })

  const handleDelete = async () => {
    if (!typeToDelete) return
    setDeleting(true)

    try {
      await deleteAuditType(typeToDelete.id)
      showToast(settingsT.deleteSuccess || (isAr ? 'تم الحذف' : 'Deleted successfully'), 'success')
      fetchTypes()
    } catch {
      showToast(settingsT.deleteFailed || (isAr ? 'فشل الحذف' : 'Delete failed'), 'error')
    } finally {
      setDeleting(false)
      setOpenDelete(false)
      setTypeToDelete(null)
    }
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box
        sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}
      >
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: '10px',
                bgcolor: 'action.hover',
                border: '1px solid',
                borderColor: 'divider',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'text.secondary'
              }}
            >
              <Tag size={20} />
            </Box>
            <Typography variant='h4' fontWeight={800} sx={{ fontSize: { xs: '1.35rem', md: '1.75rem' } }}>
              {settingsT.pageTitle || (isAr ? 'أنواع المراجعة' : 'Audit Types')}
            </Typography>
          </Box>
          <Typography
            variant='body1'
            color='text.secondary'
            sx={{ ml: { xs: 0, md: 7 }, mt: { xs: 1, md: 0 }, fontSize: '1rem', lineHeight: 1.6 }}
          >
            {settingsT.pageSubtitle ||
              (isAr
                ? 'إدارة تصنيفات المراجعات المستخدمة في القوالب والمراجعات'
                : 'Manage audit classifications used in templates and runtime audits')}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
          <ExportButton
            fetcher={() => Promise.resolve(data)}
            columns={auditTypeExportColumns}
            filename='audit-types'
            sheetName='Audit Types'
            langValue={langValue}
            permission={PERMISSIONS.EXPORT.ANY}
          />
          <PermissionGate permission={PERMISSIONS.AUDITS.TEMPLATES_MANAGE}>
            <Button
              variant='contained'
              startIcon={<i className='ri-add-line' />}
              sx={{ borderRadius: '10px', px: 3, py: 1.25, fontSize: '0.9375rem', fontWeight: 600 }}
              onClick={() => {
                setSelectedType(null)
                setFormMode('add')
                setOpenForm(true)
              }}
              suppressHydrationWarning
            >
              {settingsT.addTitle || (isAr ? 'إضافة نوع مراجعة' : 'Add Audit Type')}
            </Button>
          </PermissionGate>
        </Box>
      </Box>

      <SharedTable
        table={table}
        loading={loading}
        columnsCount={columns.length}
        size='large'
        onRowClick={openTypeDetails}
        emptyMessage={settingsT.empty || (isAr ? 'لا توجد أنواع مراجعة' : 'No audit types')}
        loadingMessage={(dictionary['shared'] as { Loading?: string } | undefined)?.Loading || 'Loading...'}
      />

      <AuditTypeForm
        open={openForm}
        setOpen={setOpenForm}
        mode={formMode}
        initialData={selectedType || undefined}
        onSuccess={fetchTypes}
      />

      <DeleteConfirmDialog
        open={openDelete}
        itemName={
          (isAr ? typeToDelete?.nameAr || typeToDelete?.name : typeToDelete?.name) || ''
        }
        deleting={deleting}
        onClose={() => setOpenDelete(false)}
        onConfirm={handleDelete}
      />

      {ToastElement}
    </Box>
  )
}

export default AuditTypesListTable
