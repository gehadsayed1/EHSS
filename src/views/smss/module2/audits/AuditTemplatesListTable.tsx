'use client'

import { useState, useCallback, useEffect, useMemo, useRef } from 'react'

import { useParams, usePathname, useRouter, useSearchParams } from 'next/navigation'

import {
  Typography,
  Box,
  Button,
  IconButton,
  TablePagination,
  Chip,
  Tooltip,
  TextField,
  InputAdornment,
  alpha,
  useTheme
} from '@mui/material'
import { Plus, FileText, ClipboardList, Wrench } from 'lucide-react'
import { createColumnHelper, getCoreRowModel, useReactTable } from '@tanstack/react-table'

import SharedTable from '@/components/table/SharedTable'
import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import { useDictionary } from '@/contexts/DictionaryContext'
import ExportButton from '@/components/shared/ExportButton'
import { templateExportColumns } from '@/utils/exportColumns'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import type { AuditTemplateListItemDTO } from '@/services/operations-safety-services/audits/types'
import { deleteAuditTemplate, getAuditTemplatesPaged } from '@/services/operations-safety-services/audits'
import { useSSRSafeDate } from '@/utils/dateFormat'
import DeleteConfirmDialog from '@/components/dialogs/DeleteConfirmDialog'
import { useToast } from '../useToast'
import AuditTemplateForm from './AuditTemplateForm'
import { getCategoryMeta, inferAuditCategory, type AuditCategory } from './utils/auditTypeCategory'

const DEFAULT_PAGE_SIZE = 10
const INPUT_HEIGHT = 40
const columnHelper = createColumnHelper<AuditTemplateListItemDTO>()

const makeSearchFieldSx = (active: boolean) => ({
  '& .MuiOutlinedInput-root': {
    height: INPUT_HEIGHT,
    borderRadius: '10px',
    transition: 'box-shadow 0.2s, border-color 0.2s',
    bgcolor: active ? 'primary.lighter' : 'transparent',
    '& fieldset': {
      borderColor: active ? 'primary.light' : 'divider',
      borderWidth: active ? '2px' : '1.5px'
    },
    '&:hover fieldset': { borderColor: 'primary.light' },
    '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' },
    '&.Mui-focused': { boxShadow: '0 0 0 3px rgba(var(--mui-palette-primary-mainChannel) / 0.10)' }
  },
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem', py: 0 }
})

const pickLocalized = (
  row: AuditTemplateListItemDTO,
  isAr: boolean,
  enKey: 'name' | 'description',
  arKey: 'nameAr' | 'descriptionAr'
) => {
  const en = row[enKey]
  const ar = row[arKey]

  return (isAr ? ar || en : en || ar) || '—'
}

const AuditTemplatesListTable = () => {
  const theme = useTheme()
  const params = useParams()
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()
  const t = useAuditTranslations()
  const dictionary = useDictionary()
  const { formatDate } = useSSRSafeDate()
  const { showToast, ToastElement } = useToast()
  const common = t?.common || {}
  const templatesT = (t?.templates || {}) as Record<string, string>
  const columnsT = (t?.templates as { columns?: Record<string, string> })?.columns || {}
  const categoryT = (t?.templates as { category?: Record<string, string> })?.category || {}

  const { lang } = params
  const langValue = (Array.isArray(lang) ? lang[0] : lang) || 'en'
  const isAr = langValue === 'ar'

  const initialPage = searchParams.get('Page') ? Math.max(0, parseInt(searchParams.get('Page')!, 10) - 1) : 0

  const initialPageSize = searchParams.get('PageSize') ? parseInt(searchParams.get('PageSize')!, 10) : DEFAULT_PAGE_SIZE

  const initialSearch = searchParams.get('SearchTerm') || ''

  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<AuditTemplateListItemDTO[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(initialPage)
  const [pageSize, setPageSize] = useState(initialPageSize)
  const [globalFilter, setGlobalFilter] = useState(initialSearch)

  const [openForm, setOpenForm] = useState(false)
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add')
  const [selectedTemplate, setSelectedTemplate] = useState<AuditTemplateListItemDTO | null>(null)

  const [openDeleteDialog, setOpenDeleteDialog] = useState(false)
  const [templateToDelete, setTemplateToDelete] = useState<AuditTemplateListItemDTO | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const showToastRef = useRef(showToast)

  showToastRef.current = showToast

  const buildQueryString = useCallback(() => {
    const nextParams = new URLSearchParams()

    if (page > 0) nextParams.set('Page', (page + 1).toString())
    if (pageSize !== DEFAULT_PAGE_SIZE) nextParams.set('PageSize', pageSize.toString())
    if (globalFilter) nextParams.set('SearchTerm', globalFilter)

    return nextParams.toString()
  }, [globalFilter, page, pageSize])

  useEffect(() => {
    const nextQuery = buildQueryString()
    const currentQuery = searchParams.toString()

    if (nextQuery === currentQuery) return

    router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname, { scroll: false })
  }, [buildQueryString, pathname, router, searchParams])

  const loadTemplates = useCallback(async () => {
    setLoading(true)

    try {
      const result = await getAuditTemplatesPaged({
        Page: page + 1,
        PageSize: pageSize,
        SearchTerm: globalFilter || undefined
      })

      setData(result.items || [])
      setTotalCount(result.totalCount || 0)
    } catch {
      showToastRef.current(
        templatesT.loadFailed || (isAr ? 'فشل تحميل القوالب' : 'Failed to load audit templates'),
        'error'
      )
      setData([])
      setTotalCount(0)
    } finally {
      setLoading(false)
    }
  }, [globalFilter, isAr, page, pageSize, templatesT.loadFailed])

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadTemplates()
    }, 400)

    return () => clearTimeout(timer)
  }, [loadTemplates])

  const handleAddNew = () => {
    setFormMode('add')
    setSelectedTemplate(null)
    setOpenForm(true)
  }

  const openTemplateDetails = (template: AuditTemplateListItemDTO) => {
    router.push(`/${langValue}/operations-safety/audits/templates/${template.id}`)
  }

  const handleEdit = (template: AuditTemplateListItemDTO) => {
    setFormMode('edit')
    setSelectedTemplate(template)
    setOpenForm(true)
  }

  const handleDeleteClick = (template: AuditTemplateListItemDTO) => {
    setTemplateToDelete(template)
    setOpenDeleteDialog(true)
  }

  const confirmDelete = async () => {
    if (!templateToDelete) return
    setIsDeleting(true)

    try {
      await deleteAuditTemplate(templateToDelete.id)
      showToast(common.deleteSuccess || 'Deleted successfully', 'success')
      setOpenDeleteDialog(false)
      setData(prev => prev.filter(item => item.id !== templateToDelete.id))
      setTotalCount(prev => Math.max(0, prev - 1))
    } catch {
      showToast(common.deleteFailed || 'Failed to delete', 'error')
    } finally {
      setIsDeleting(false)
      setTemplateToDelete(null)
    }
  }

  const renderCategoryChip = (row: AuditTemplateListItemDTO) => {
    const category =
      inferAuditCategory(row) ||
      (row.auditTypeName?.toLowerCase().includes('tech') || row.auditTypeNameAr?.includes('فني')
        ? 'technical'
        : row.auditTypeName?.toLowerCase().includes('admin') || row.auditTypeNameAr?.includes('إدار')
          ? 'administrative'
          : null)

    if (!category) {
      return (
        <Chip
          size='small'
          variant='outlined'
          label={isAr ? row.auditTypeNameAr || row.auditTypeName : row.auditTypeName || row.auditTypeNameAr}
          sx={{ fontWeight: 600 }}
        />
      )
    }

    const meta = getCategoryMeta(category as AuditCategory, isAr)
    const isAdmin = category === 'administrative'

    return (
      <Chip
        size='small'
        icon={isAdmin ? <ClipboardList size={14} /> : <Wrench size={14} />}
        label={meta.label}
        color={isAdmin ? 'info' : 'warning'}
        variant='tonal'
        sx={{ fontWeight: 600, '& .MuiChip-icon': { ml: 0.5 } }}
      />
    )
  }

  const columns = useMemo(
    () => [
      columnHelper.display({
        id: 'name',
        header: templatesT.name || columnsT.name || (isAr ? 'اسم النموذج' : 'Template name'),
        cell: ({ row }) => {
          const primary = pickLocalized(row.original, isAr, 'name', 'nameAr')
          const secondary = isAr ? row.original.name : row.original.nameAr

          return (
            <Box>
              <Typography variant='body2' fontWeight={700} color='primary.main'>
                {primary}
              </Typography>
              {secondary && secondary !== primary && (
                <Typography variant='caption' color='text.secondary' sx={{ display: 'block' }}>
                  {secondary}
                </Typography>
              )}
            </Box>
          )
        },
        meta: { sticky: 'left' }
      }),
      columnHelper.display({
        id: 'category',
        header: columnsT.category || templatesT.type || (isAr ? 'نوع التدقيق' : 'Audit category'),
        cell: ({ row }) => renderCategoryChip(row.original)
      }),
      columnHelper.display({
        id: 'description',
        header: columnsT.description || (isAr ? 'الوصف' : 'Description'),
        cell: ({ row }) => (
          <Typography
            variant='body2'
            color='text.secondary'
            sx={{
              maxWidth: 280,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              lineHeight: 1.5
            }}
          >
            {pickLocalized(row.original, isAr, 'description', 'descriptionAr')}
          </Typography>
        )
      }),
      columnHelper.display({
        id: 'findingsCount',
        header: columnsT.findingsCount || (isAr ? 'ملاحظات معرّفة' : 'Predefined findings'),
        cell: ({ row }) => {
          const count = row.original.findings?.length ?? 0

          return (
            <Chip
              size='small'
              label={count}
              color={count > 0 ? 'primary' : 'default'}
              variant={count > 0 ? 'tonal' : 'outlined'}
              sx={{ fontWeight: 700, minWidth: 36 }}
            />
          )
        }
      }),
      columnHelper.accessor('createdByName', {
        header: templatesT['created-by'] || columnsT.createdBy || (isAr ? 'أنشئ بواسطة' : 'Created by'),
        cell: info => (
          <Typography variant='body2' fontWeight={500}>
            {info.getValue() || '—'}
          </Typography>
        )
      }),
      columnHelper.accessor('createdAt', {
        header: templatesT['created-at'] || columnsT.createdAt || (isAr ? 'تاريخ الإنشاء' : 'Created at'),
        cell: info => (
          <Typography variant='body2' fontWeight={500}>
            {formatDate(new Date(info.getValue()), isAr ? 'ar-EG' : 'en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric'
            })}
          </Typography>
        )
      }),
      columnHelper.accessor('isActive', {
        header: templatesT.status || (isAr ? 'الحالة' : 'Status'),
        cell: info => (
          <Chip
            label={info.getValue() ? templatesT.active || 'Active' : templatesT['not-active'] || 'Inactive'}
            size='small'
            color={info.getValue() ? 'success' : 'default'}
            variant='tonal'
            sx={{ fontWeight: 600 }}
          />
        )
      }),
      columnHelper.display({
        id: 'actions',
        header: templatesT.actions || (isAr ? 'إجراءات' : 'Actions'),
        cell: info => {
          const row = info.row.original

          return (
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
              <Tooltip title={common.view || 'View'}>
                <IconButton
                  size='small'
                  color='primary'
                  onClick={e => {
                    e.stopPropagation()
                    openTemplateDetails(row)
                  }}
                >
                  <i className='ri-eye-line' style={{ fontSize: 18 }} />
                </IconButton>
              </Tooltip>
              <PermissionGate permission={PERMISSIONS.AUDITS.TEMPLATES_MANAGE}>
                <Tooltip title={common.edit || 'Edit'}>
                  <IconButton
                    size='small'
                    sx={{ color: 'warning.main' }}
                    onClick={e => {
                      e.stopPropagation()
                      handleEdit(row)
                    }}
                  >
                    <i className='ri-edit-line' style={{ fontSize: 18 }} />
                  </IconButton>
                </Tooltip>
              </PermissionGate>
              <PermissionGate permission={PERMISSIONS.AUDITS.TEMPLATES_MANAGE}>
                <Tooltip title={common.delete || 'Delete'}>
                  <IconButton
                    size='small'
                    sx={{ color: 'error.main' }}
                    onClick={e => {
                      e.stopPropagation()
                      handleDeleteClick(row)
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
    [common, columnsT, formatDate, isAr, templatesT, theme.palette]
  )

  const table = useReactTable({
    data,
    columns: columns as any,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    filterFns: {} as any
  })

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
                bgcolor: alpha(theme.palette.primary.main, 0.1),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'primary.main'
              }}
            >
              <FileText size={20} />
            </Box>
            <Typography variant='h4' fontWeight={800} sx={{ fontSize: { xs: '1.35rem', md: '1.75rem' } }}>
              {templatesT.title || (isAr ? 'نماذج المراجعة' : 'Audit Templates')}
            </Typography>
          </Box>
          <Typography
            variant='body1'
            color='text.secondary'
            sx={{ ml: { xs: 0, md: 7 }, fontSize: '1rem', lineHeight: 1.6 }}
          >
            {categoryT.listHint ||
              (isAr
                ? 'نماذج تدقيق إداري وفني مع ملاحظات معرّفة مسبقًا'
                : 'Administrative and technical templates with predefined findings')}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
          <ExportButton
            fetcher={async () => {
              const result = await getAuditTemplatesPaged({ Page: 1, PageSize: 10000 })
              return result.items || []
            }}
            columns={templateExportColumns}
            filename='audit-templates'
            sheetName='Audit Templates'
            langValue={langValue}
            permission={PERMISSIONS.EXPORT.ANY}
          />
          <PermissionGate permission={PERMISSIONS.AUDITS.TEMPLATES_MANAGE}>
            <Button
              variant='contained'
              startIcon={<Plus size={18} />}
              sx={{ borderRadius: '10px', px: 3, py: 1.25, fontWeight: 600 }}
              onClick={handleAddNew}
            >
              {templatesT['add-new'] || (isAr ? 'إضافة نموذج' : 'Add template')}
            </Button>
          </PermissionGate>
        </Box>
      </Box>

      <Box sx={{ maxWidth: 360 }}>
        <Typography variant='caption' fontWeight={700} color='text.secondary' sx={{ display: 'block', mb: 1, ml: 0.5 }}>
          {t?.table?.search || (isAr ? 'بحث' : 'Search')}
        </Typography>
        <TextField
          fullWidth
          size='small'
          placeholder={templatesT.search || (isAr ? 'بحث في النماذج...' : 'Search templates...')}
          value={globalFilter}
          onChange={e => {
            setGlobalFilter(e.target.value)
            setPage(0)
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position='start'>
                <i className='ri-search-line' style={{ fontSize: 18, opacity: 0.5 }} />
              </InputAdornment>
            ),
            endAdornment: globalFilter ? (
              <InputAdornment position='end'>
                <IconButton
                  size='small'
                  edge='end'
                  sx={{ p: 0.5 }}
                  onClick={() => {
                    setGlobalFilter('')
                    setPage(0)
                  }}
                >
                  <i className='ri-close-line' style={{ fontSize: 16 }} />
                </IconButton>
              </InputAdornment>
            ) : undefined
          }}
          sx={makeSearchFieldSx(!!globalFilter)}
        />
      </Box>

      <SharedTable
        table={table}
        loading={loading}
        columnsCount={columns.length}
        size='comfortable'
        onRowClick={openTemplateDetails}
        emptyMessage={common.noResults || (isAr ? 'لا توجد نماذج' : 'No templates found')}
        loadingMessage={(dictionary['shared'] as { Loading?: string } | undefined)?.Loading || 'Loading...'}
      />

      <TablePagination
        component='div'
        rowsPerPageOptions={[5, 10, 25, 50]}
        count={totalCount}
        rowsPerPage={pageSize}
        page={page}
        onPageChange={(_, newPage) => setPage(newPage)}
        onRowsPerPageChange={e => {
          setPageSize(parseInt(e.target.value, 10))
          setPage(0)
        }}
        labelRowsPerPage={isAr ? 'صفوف لكل صفحة' : 'Rows per page'}
      />

      <DeleteConfirmDialog
        open={openDeleteDialog}
        itemName={templateToDelete ? (isAr ? templateToDelete.nameAr : templateToDelete.name) : ''}
        deleting={isDeleting}
        onClose={() => setOpenDeleteDialog(false)}
        onConfirm={confirmDelete}
      />

      <AuditTemplateForm
        open={openForm}
        setOpen={setOpenForm}
        mode={formMode}
        initialData={selectedTemplate}
        onSuccess={() => loadTemplates()}
      />

      {ToastElement}
    </Box>
  )
}

export default AuditTemplatesListTable
