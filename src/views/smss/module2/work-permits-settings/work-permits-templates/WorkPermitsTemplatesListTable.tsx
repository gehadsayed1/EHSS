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
  Tooltip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Card,
  Divider,
  TablePagination,
  Skeleton,
  IconButton,
  Chip,
  TextField,
  InputAdornment,
  MenuItem
} from '@mui/material'

import { useWorkPermitTranslations } from '@/hooks/useWorkPermitTranslations'
import { getWorkPermitsTemplates } from '@/services/operations-safety-services/workPermits'
import type { WorkPermitTemplate } from '@/services/operations-safety-services/workPermits'
import { deleteWorkPermitTemplateAction } from '@/server/actions/workPermitTemplateActions'
import ViewWorkPermitTemplateDialog from './ViewWorkPermitTemplateDialog'
import WorkPermitsTemplatesForm from './WorkPermitsTemplatesForm'
import type { ShowToastFn } from './WorkPermitsTemplatesForm'
import ExportButton from '@/components/shared/ExportButton'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { wpTemplateExportColumns } from '@/utils/exportColumns'

const DEFAULT_PAGE_SIZE = 10

const DebouncedInput = ({
  value: initialValue,
  onChange,
  debounce = 400,
  ...props
}: {
  value: string
  onChange: (value: string) => void
  debounce?: number
} & Omit<React.ComponentProps<typeof TextField>, 'onChange'>) => {
  const [value, setValue] = useState(initialValue)
  const isMounted = useRef(false)
  const onChangeRef = useRef(onChange)

  onChangeRef.current = onChange

  useEffect(() => {
    setValue(initialValue)
  }, [initialValue])

  useEffect(() => {
    if (!isMounted.current) {
      isMounted.current = true

      return
    }

    const timer = setTimeout(() => onChangeRef.current(value), debounce)

    return () => clearTimeout(timer)
  }, [value, debounce])

  return <TextField {...props} value={value} onChange={e => setValue(e.target.value)} size='small' />
}

type Props = {
  initialData?: {
    items: any[]
    totalCount: number
    page: number
    pageSize: number
    totalPages: number
    hasPreviousPage: boolean
    hasNextPage: boolean
  }
}

const WorkPermitsTemplatesListTable = ({ initialData }: Props) => {
  const { lang } = useParams()
  const langValue = (Array.isArray(lang) ? lang[0] : lang) || 'en'
  const isAr = langValue === 'ar'
  const t = useWorkPermitTranslations()

  const hasHydrated = useRef(false)

  const [data, setData] = useState<WorkPermitTemplate[]>(initialData?.items ?? [])
  const [totalRows, setTotalRows] = useState(initialData?.totalCount ?? 0)
  const [loading, setLoading] = useState(!initialData)
  const [error, setError] = useState<string | null>(null)

  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('')

  const [viewItem, setViewItem] = useState<WorkPermitTemplate | null>(null)
  const [viewOpen, setViewOpen] = useState(false)

  const [formOpen, setFormOpen] = useState(false)
  const [editItem, setEditItem] = useState<any>(null)

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean
    item: WorkPermitTemplate | null
    deleting: boolean
  }>({ open: false, item: null, deleting: false })
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const showSnackbar: ShowToastFn = (message, type) => {
    setSnackbar({ open: true, message, severity: type === 'success' ? 'success' : 'error' })
  }

  const fetchData = async () => {
    setLoading(true)
    setError(null)

    try {
      const result = await getWorkPermitsTemplates({
        Page: page + 1,
        PageSize: pageSize,
        SearchTerm: search || undefined,
        isActive: statusFilter === '' ? undefined : statusFilter === 'true'
      })

      setData(result.items)
      setTotalRows(result.totalCount)
    } catch {
      setError(t?.settings?.templates?.loadError ?? 'Failed to load templates')
      showSnackbar(t?.settings?.templates?.loadError ?? 'Failed to load templates', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (initialData && !hasHydrated.current) {
      hasHydrated.current = true
      // eslint-disable-next-line react-hooks/exhaustive-deps

      return
    }

    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pageSize, search, statusFilter])

  const handleView = (item: WorkPermitTemplate) => {
    setViewItem(item)
    setViewOpen(true)
  }

  const handleEdit = (item: WorkPermitTemplate) => {
    setEditItem(item)
    setFormOpen(true)
  }

  const handleAdd = () => {
    setEditItem(null)
    setFormOpen(true)
  }

  const handleFormSuccess = () => {
    showSnackbar(
      editItem
        ? (t?.settings?.templates?.editSuccess ?? 'Template updated successfully')
        : (t?.settings?.templates?.addSuccess ?? 'Template created successfully'),
      'success'
    )
    setFormOpen(false)
    setEditItem(null)
    fetchData()
  }

  const handleDeleteConfirm = async () => {
    if (!deleteDialog.item) return
    setDeleteDialog(d => ({ ...d, deleting: true }))
    const result = await deleteWorkPermitTemplateAction(deleteDialog.item.id)

    setDeleteDialog({ open: false, item: null, deleting: false })

    if (result.success) {
      showSnackbar(t?.settings?.templates?.deleteSuccess ?? 'Template deleted successfully', 'success')
      fetchData()
    } else {
      showSnackbar(result.error || (t?.settings?.templates?.deleteFailed ?? 'Delete failed'), 'error')
    }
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
          <Typography variant='h5' fontWeight={700} color='text.primary'>
            {t?.settings?.templates?.listTitle ?? 'Work Permit Templates'}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }}>
            {t?.settings?.templates?.listSubtitle ?? 'Manage work permit templates'}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          <Tooltip title={t?.list?.title ?? 'Work Permits'}>
            <Button
              component='a'
              href={`/${langValue}/operations-safety/work-permits`}
              variant='outlined'
              color='inherit'
              size='small'
              startIcon={<i className='ri-file-key-line' />}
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
              {t?.list?.title ?? 'Permits'}
            </Button>
          </Tooltip>
          <Button
            variant='contained'
            startIcon={<i className='ri-add-line' />}
            onClick={handleAdd}
            sx={{
              borderRadius: '12px',
              background: 'linear-gradient(135deg, var(--mui-palette-warning-light), var(--mui-palette-warning-dark))',
              boxShadow: '0 4px 12px rgba(var(--mui-palette-warning-mainChannel) / 0.35)',
              '&:hover': { boxShadow: '0 6px 16px rgba(var(--mui-palette-warning-mainChannel) / 0.45)' }
            }}
          >
            {t?.settings?.templates?.addButton ?? 'Add Template'}
          </Button>
          <ExportButton
            fetcher={() => getWorkPermitsTemplates({ Page: 1, PageSize: 10000 }).then(r => r.items)}
            columns={wpTemplateExportColumns}
            filename="Work_Permit_Templates"
            sheetName="Templates"
            title="Work Permit Templates"
            langValue={langValue}
            permission={PERMISSIONS.EXPORT.ANY}
          />
        </Box>
      </Box>

      {/* Filter — confined spaces pattern */}
      <Box
        sx={{
          display: 'flex',
          gap: 1.5,
          alignItems: 'flex-end',
          flexWrap: 'wrap',
          mb: 2.5,
          p: 2,
          borderRadius: '14px',
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper'
        }}
      >
        <Box sx={{ flex: '1 1 200px', minWidth: 160 }}>
          <Typography
            variant='caption'
            fontWeight={600}
            color='text.secondary'
            sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
          >
            {t?.filter?.search ?? 'Search'}
          </Typography>
          <DebouncedInput
            fullWidth
            placeholder={t?.settings?.templates?.searchPlaceholder ?? 'Search templates...'}
            value={search}
            onChange={v => {
              setSearch(v)
              setPage(0)
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position='start'>
                  <i className='ri-search-line' style={{ fontSize: 15, opacity: 0.45 }} />
                </InputAdornment>
              )
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                height: 40,
                borderRadius: '10px',
                '& fieldset': { borderColor: 'divider', borderWidth: '1.5px' },
                '&:hover fieldset': { borderColor: 'primary.light' },
                '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' }
              },
              '& .MuiOutlinedInput-input': { fontSize: '0.875rem', py: 0 }
            }}
          />
        </Box>
        <Box sx={{ minWidth: 120 }}>
          <Typography
            variant='caption'
            fontWeight={600}
            color='text.secondary'
            sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
          >
            {t?.filter?.status ?? 'Status'}
          </Typography>
          <TextField
            select
            fullWidth
            value={statusFilter}
            onChange={e => {
              setStatusFilter(e.target.value)
              setPage(0)
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                height: 40,
                borderRadius: '10px',
                '& fieldset': { borderColor: 'divider', borderWidth: '1.5px' },
                '&:hover fieldset': { borderColor: 'primary.light' },
                '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' }
              },
              '& .MuiOutlinedInput-input': { fontSize: '0.875rem', py: 0 }
            }}
          >
            <MenuItem value=''>{t?.settings?.common?.all ?? 'All'}</MenuItem>
            <MenuItem value='true'>{t?.settings?.common?.active ?? 'Active'}</MenuItem>
            <MenuItem value='false'>{t?.settings?.common?.inactive ?? 'Inactive'}</MenuItem>
          </TextField>
        </Box>
        <Button
          variant='outlined'
          color='inherit'
          size='small'
          onClick={fetchData}
          disabled={loading}
          startIcon={<i className='ri-refresh-line' />}
          sx={{
            height: 40,
            borderRadius: '10px',
            fontWeight: 600,
            textTransform: 'none',
            borderColor: 'divider',
            minWidth: 0
          }}
        >
          <i className='ri-refresh-line' />
        </Button>
      </Box>

      {/* Table — confined spaces pattern */}
      <Card
        elevation={0}
        sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px', overflow: 'hidden' }}
      >
        <TableContainer component={Paper} elevation={0} sx={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: 700 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
                <TableCell
                  sx={{
                    fontWeight: 700,
                    fontSize: '0.72rem',
                    textTransform: 'uppercase',
                    letterSpacing: 0.7,
                    color: 'text.secondary',
                    py: 1.5,
                    px: 2
                  }}
                >
                  {t?.settings?.templates?.columns?.name ?? 'Name'}
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 700,
                    fontSize: '0.72rem',
                    textTransform: 'uppercase',
                    letterSpacing: 0.7,
                    color: 'text.secondary',
                    py: 1.5,
                    px: 2
                  }}
                >
                  {t?.settings?.templates?.columns?.permitTypes ?? 'Permit Types'}
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 700,
                    fontSize: '0.72rem',
                    textTransform: 'uppercase',
                    letterSpacing: 0.7,
                    color: 'text.secondary',
                    py: 1.5,
                    px: 2
                  }}
                >
                  {t?.settings?.templates?.columns?.requirements ?? 'Requirements'}
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 700,
                    fontSize: '0.72rem',
                    textTransform: 'uppercase',
                    letterSpacing: 0.7,
                    color: 'text.secondary',
                    py: 1.5,
                    px: 2
                  }}
                >
                  {t?.settings?.templates?.columns?.status ?? 'Status'}
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 700,
                    fontSize: '0.72rem',
                    textTransform: 'uppercase',
                    letterSpacing: 0.7,
                    color: 'text.secondary',
                    py: 1.5,
                    px: 2
                  }}
                >
                  {t?.settings?.templates?.columns?.createdAt ?? 'Created At'}
                </TableCell>
                <TableCell
                  align='center'
                  sx={{
                    fontWeight: 700,
                    fontSize: '0.72rem',
                    textTransform: 'uppercase',
                    letterSpacing: 0.7,
                    color: 'text.secondary',
                    py: 1.5,
                    px: 2,
                    width: 100
                  }}
                >
                  {t?.settings?.templates?.columns?.actions ?? 'Actions'}
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                [...Array(pageSize)].map((_, i) => (
                  <TableRow key={`sk-${i}`}>
                    {[...Array(6)].map((_, c) => (
                      <TableCell key={c}>
                        <Skeleton variant='text' height={24} />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={6} align='center' sx={{ py: 6 }}>
                    <Alert severity='error' sx={{ display: 'inline-flex' }}>
                      {error}
                    </Alert>
                  </TableCell>
                </TableRow>
              ) : data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align='center' sx={{ py: 6 }}>
                    <Typography variant='body2' color='text.secondary'>
                      {t?.settings?.templates?.noTemplates ?? 'No templates found'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                data.map(item => (
                  <TableRow key={item.id} hover>
                    <TableCell sx={{ py: 1.5, px: 2 }}>
                      <Typography variant='body2' fontWeight={600}>
                        {isAr && item.nameAr ? item.nameAr : item.name}
                      </Typography>
                      {item.description && (
                        <Typography variant='caption' color='text.secondary' sx={{ display: 'block' }}>
                          {isAr && item.descriptionAr ? item.descriptionAr : item.description}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell sx={{ py: 1.5, px: 2 }}>
                      <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                        {item.permitTypes?.slice(0, 3).map(pt => (
                          <Chip
                            key={pt.id}
                            size='small'
                            label={isAr ? pt.nameAr : pt.name}
                            variant='outlined'
                            sx={{ borderRadius: '6px' }}
                          />
                        ))}
                        {(item.permitTypes?.length ?? 0) > 3 && (
                          <Chip
                            size='small'
                            label={`+${item.permitTypes.length - 3}`}
                            variant='outlined'
                            color='default'
                            sx={{ borderRadius: '6px' }}
                          />
                        )}
                      </Box>
                    </TableCell>
                    <TableCell sx={{ py: 1.5, px: 2 }}>
                      <Chip
                        size='small'
                        label={item.requirements?.length ?? 0}
                        color='info'
                        variant='outlined'
                        sx={{ borderRadius: '6px' }}
                      />
                    </TableCell>
                    <TableCell sx={{ py: 1.5, px: 2 }}>
                      <Box
                        component='span'
                        sx={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          px: 1.25,
                          py: 0.25,
                          borderRadius: '8px',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          ...(item.isActive
                            ? { color: 'success.dark', bgcolor: 'success.lighter' }
                            : { color: 'text.secondary', bgcolor: 'action.hover' })
                        }}
                      >
                        {item.isActive
                          ? (t?.settings?.common?.active ?? 'Active')
                          : (t?.settings?.common?.inactive ?? 'Inactive')}
                      </Box>
                    </TableCell>
                    <TableCell sx={{ py: 1.5, px: 2 }}>
                      <Typography variant='caption' color='text.secondary'>
                        {new Date(item.createdAt).toLocaleDateString()}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 1.5, px: 2 }} align='center'>
                      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                        <Tooltip title={t?.common?.view ?? 'View'} arrow>
                          <IconButton size='small' color='info' onClick={() => handleView(item)}>
                            <i className='ri-eye-line' style={{ fontSize: 15 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title={t?.common?.edit ?? 'Edit'} arrow>
                          <IconButton size='small' color='primary' onClick={() => handleEdit(item)}>
                            <i className='ri-pencil-line' style={{ fontSize: 15 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title={t?.common?.delete ?? 'Delete'} arrow>
                          <IconButton
                            size='small'
                            color='error'
                            onClick={() => setDeleteDialog({ open: true, item, deleting: false })}
                          >
                            <i className='ri-delete-bin-line' style={{ fontSize: 15 }} />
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
        <Divider />
        <TablePagination
          component='div'
          count={totalRows}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={pageSize}
          onRowsPerPageChange={e => {
            setPageSize(Number(e.target.value))
            setPage(0)
          }}
          rowsPerPageOptions={[5, 10, 25]}
          labelRowsPerPage={t?.common?.rowsPerPage ?? 'Rows per page'}
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} ${t?.common?.of ?? 'of'} ${count}`}
          sx={{ borderTop: 0 }}
        />
      </Card>

      {/* View Dialog */}
      <ViewWorkPermitTemplateDialog
        open={viewOpen}
        item={viewItem}
        onClose={() => {
          setViewOpen(false)
          setViewItem(null)
        }}
      />

      {/* Add/Edit Form Dialog */}
      <WorkPermitsTemplatesForm
        open={formOpen}
        setOpen={v => {
          setFormOpen(v)
          if (!v) setEditItem(null)
        }}
        mode={editItem ? 'edit' : 'add'}
        initialData={editItem}
        onSuccess={handleFormSuccess}
        showToast={showSnackbar}
      />

      {/* Delete Confirmation */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => !deleteDialog.deleting && setDeleteDialog({ open: false, item: null, deleting: false })}
        maxWidth='xs'
        fullWidth
        slotProps={{ paper: { sx: { borderRadius: '16px' } } }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>{t?.settings?.templates?.deleteTitle ?? 'Delete Template'}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {t?.settings?.templates?.deleteConfirm ?? 'Are you sure you want to delete this template?'}
          </DialogContentText>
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
                {isAr && deleteDialog.item.nameAr ? deleteDialog.item.nameAr : deleteDialog.item.name}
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
            {t?.settings?.common?.cancel ?? 'Cancel'}
          </Button>
          <Button
            variant='contained'
            color='error'
            onClick={handleDeleteConfirm}
            disabled={deleteDialog.deleting}
            startIcon={deleteDialog.deleting ? <CircularProgress size={14} color='inherit' /> : undefined}
            sx={{ borderRadius: '10px' }}
          >
            {deleteDialog.deleting ? (t?.common?.deleting ?? 'Deleting...') : (t?.common?.delete ?? 'Delete')}
          </Button>
        </DialogActions>
      </Dialog>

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
    </Box>
  )
}

export default WorkPermitsTemplatesListTable
