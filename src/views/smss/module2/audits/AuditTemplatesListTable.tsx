'use client'

import { useState, useCallback, useMemo } from 'react'

import { useParams, useRouter } from 'next/navigation'
import {
  Typography,
  Box,
  Button,
  IconButton,
  Card,
  CardHeader,
  Skeleton,
  TablePagination,
  Chip,
  Tooltip,
  Paper,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody
} from '@mui/material'
import { Plus, Search, Eye, SquarePen, Trash2, User, Clock, FileText } from 'lucide-react'

import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import type {
  AuditTemplatesResponse,
  AuditTemplateListItemDTO
} from '@/services/operations-safety-services/audits/types'
import { deleteAuditTemplate } from '@/services/operations-safety-services/audits'
import { useSSRSafeDate } from '@/utils/dateFormat'
import DeleteConfirmDialog from '@/components/dialogs/DeleteConfirmDialog'
import tableStyles from '@core/styles/table.module.css'
import { useDebouncedEffect } from './hooks/useStableEffect'
import { useToast } from '../useToast'
import AuditTemplateForm from './AuditTemplateForm'

const DEFAULT_PAGE_SIZE = 10

interface Props {
  initialData?: AuditTemplatesResponse
}

const AuditTemplatesListTable = ({ initialData }: Props) => {
  const params = useParams()
  const router = useRouter()
  const t = useAuditTranslations()
  const { formatDate } = useSSRSafeDate()
  const { showToast, ToastElement } = useToast()
  const common = t?.common || {}
  const templatesT = t?.templates || {}

  const { lang } = params
  const langValue = (Array.isArray(lang) ? lang[0] : lang) || 'en'
  const isRtl = langValue === 'ar'

  // State
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<AuditTemplateListItemDTO[]>(initialData?.items || [])
  const [totalCount, setTotalCount] = useState(initialData?.totalCount || 0)
  const [page, setPage] = useState(initialData?.page || 0)
  const [pageSize, setPageSize] = useState(initialData?.pageSize || DEFAULT_PAGE_SIZE)
  const [globalFilter, setGlobalFilter] = useState('')

  const [openForm, setOpenForm] = useState(false)
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add')
  const [selectedTemplate, setSelectedTemplate] = useState<AuditTemplateListItemDTO | null>(null)

  const [openDeleteDialog, setOpenDeleteDialog] = useState(false)
  const [templateToDelete, setTemplateToDelete] = useState<AuditTemplateListItemDTO | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // URL Sync & Data Fetching
  const updateUrlAndFetch = useCallback(() => {
    const searchParams = new URLSearchParams()
    if (page > 0) searchParams.set('Page', (page + 1).toString())
    if (pageSize !== DEFAULT_PAGE_SIZE) searchParams.set('PageSize', pageSize.toString())
    if (globalFilter) searchParams.set('SearchTerm', globalFilter)

    const queryString = searchParams.toString()
    router.push(`?${queryString}`, { scroll: false })
  }, [globalFilter, page, pageSize, router])

  useDebouncedEffect(
    () => {
      updateUrlAndFetch()
    },
    [globalFilter, page, pageSize],
    500
  )

  // Handlers
  const handleAddNew = () => {
    setFormMode('add')
    setSelectedTemplate(null)
    setOpenForm(true)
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
      showToast(common.deleteSuccess || 'Audit deleted successfully', 'success')
      setOpenDeleteDialog(false)
      // Re-fetch logic or simple local removal
      setData(prev => prev.filter(item => item.id !== templateToDelete.id))
      setTotalCount(prev => prev - 1)
    } catch (err) {
      showToast(common.deleteFailed || 'Failed to delete audit', 'error')
    } finally {
      setIsDeleting(false)
      setTemplateToDelete(null)
    }
  }

  const columns = useMemo(
    () => [
      { id: 'name', label: templatesT.name || 'Template Name', minWidth: 200 },
      { id: 'type', label: templatesT.type || 'Audit Type', minWidth: 150 },
      { id: 'source', label: templatesT.source || 'Source', minWidth: 120 },
      { id: 'createdBy', label: templatesT['created-by'] || 'Created By', minWidth: 150 },
      { id: 'createdAt', label: templatesT['created-at'] || 'Created At', minWidth: 150 },
      { id: 'status', label: templatesT.status || 'Status', minWidth: 100 },
      { id: 'actions', label: templatesT.actions || 'Actions', minWidth: 120, align: 'center' as const }
    ],
    [templatesT]
  )

  return (
    <Card sx={{ boxShadow: 'none', border: '1px solid var(--mui-palette-divider)' }}>
      <CardHeader
        title={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <FileText size={24} className='text-primary' />
            <Typography variant='h5' fontWeight='700'>
              {templatesT.title || 'Audit Templates'}
            </Typography>
          </Box>
        }
        action={
          <Button
            variant='contained'
            startIcon={<Plus size={18} />}
            sx={{ fontWeight: 600, px: 3 }}
            onClick={handleAddNew}
          >
            {templatesT['add-new'] || 'Add New Template'}
          </Button>
        }
        sx={{ borderBottom: '1px solid var(--mui-palette-divider)', pb: 2 }}
      />

      <Box sx={{ p: 3, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <Box sx={{ position: 'relative', flex: '1 1 300px' }}>
          <Search
            size={18}
            className='text-slate-400'
            style={{
              position: 'absolute',
              top: '50%',
              [isRtl ? 'right' : 'left']: '12px',
              transform: 'translateY(-50%)',
              zIndex: 1
            }}
          />
          <input
            type='text'
            placeholder={templatesT.search || 'Search templates...'}
            value={globalFilter}
            onChange={e => setGlobalFilter(e.target.value)}
            className='w-full h-10 bg-slate-50 border border-slate-200 rounded-lg px-10 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all'
          />
        </Box>
      </Box>

      <TableContainer component={Paper} elevation={0} sx={{ border: 'none' }}>
        <Table stickyHeader className={tableStyles.table}>
          <TableHead>
            <TableRow>
              {columns.map(column => (
                <TableCell
                  key={column.id}
                  align={column.align || (isRtl ? 'right' : 'left')}
                  sx={{
                    minWidth: column.minWidth,
                    fontWeight: 600,
                    backgroundColor: 'var(--mui-palette-customColors-tableHeaderBg)',
                    color: 'var(--mui-palette-text-secondary)',
                    textTransform: 'uppercase',
                    fontSize: '0.75rem',
                    letterSpacing: '1px'
                  }}
                >
                  {column.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              Array.from({ length: pageSize }).map((_, i) => (
                <TableRow key={`skeleton-${i}`}>
                  {columns.map((_, colIdx) => (
                    <TableCell key={colIdx}>
                      <Skeleton variant='text' />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} align='center' sx={{ py: 8 }}>
                  <Typography color='text.secondary'>{common.noResults || 'No Results Found'}</Typography>
                </TableCell>
              </TableRow>
            ) : (
              data.map(row => (
                <TableRow key={row.id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                  {/* Name */}
                  <TableCell>
                    <Typography variant='body2' sx={{ fontWeight: 600, color: 'primary.main' }}>
                      {langValue === 'ar' ? row.nameAr : row.name}
                    </Typography>
                  </TableCell>

                  {/* Type */}
                  <TableCell>
                    <Typography variant='body2'>
                      {langValue === 'ar' ? row.auditTypeNameAr : row.auditTypeName}
                    </Typography>
                  </TableCell>

                  {/* Source */}
                  <TableCell>
                    <Typography variant='body2' color='text.secondary'>
                      {row.description || 'Internal'}
                    </Typography>
                  </TableCell>

                  {/* Created By */}
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <User size={14} className='text-slate-400' />
                      <Typography variant='body2'>{row.createdByName}</Typography>
                    </Box>
                  </TableCell>

                  {/* Created At */}
                  <TableCell>
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                      <Typography variant='body2' sx={{ fontWeight: 500 }}>
                        {formatDate(new Date(row.createdAt), isRtl ? 'ar-EG' : 'en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Clock size={12} className='text-slate-400' />
                        <Typography variant='caption' color='text.secondary'>
                          {new Date(row.createdAt).toLocaleTimeString(langValue === 'ar' ? 'ar-EG' : 'en-US', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>

                  {/* Status */}
                  <TableCell>
                    <Chip
                      label={row.isActive ? templatesT.active || 'Active' : templatesT['not-active'] || 'Not Active'}
                      size='small'
                      color={row.isActive ? 'success' : 'default'}
                      variant='tonal'
                      sx={{ fontWeight: 500 }}
                    />
                  </TableCell>

                  {/* Actions */}
                  <TableCell align='center'>
                    <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                      <Tooltip title={common.view || 'View'}>
                        <IconButton
                          size='small'
                          color='primary'
                          onClick={() => router.push(`/${langValue}/operations-safety/audits/templates/${row.id}`)}
                        >
                          <Eye size={18} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title={common.edit || 'Edit'}>
                        <IconButton size='small' color='info' onClick={() => handleEdit(row)}>
                          <SquarePen size={18} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title={common.delete || 'Delete'}>
                        <IconButton size='small' color='error' onClick={() => handleDeleteClick(row)}>
                          <Trash2 size={18} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        rowsPerPageOptions={[5, 10, 25, 50]}
        component='div'
        count={totalCount}
        rowsPerPage={pageSize}
        page={page}
        onPageChange={(_, newPage) => setPage(newPage)}
        onRowsPerPageChange={e => {
          setPageSize(parseInt(e.target.value, 10))
          setPage(0)
        }}
        labelRowsPerPage='Rows per page'
        sx={{ borderTop: '1px solid var(--mui-palette-divider)' }}
      />

      <DeleteConfirmDialog
        open={openDeleteDialog}
        itemName={templateToDelete ? (langValue === 'ar' ? templateToDelete.nameAr : templateToDelete.name) : ''}
        deleting={isDeleting}
        onClose={() => setOpenDeleteDialog(false)}
        onConfirm={confirmDelete}
      />

      <AuditTemplateForm
        open={openForm}
        setOpen={setOpenForm}
        mode={formMode}
        initialData={selectedTemplate}
        onSuccess={() => updateUrlAndFetch()}
      />

      {ToastElement}
    </Card>
  )
}

export default AuditTemplatesListTable
