'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { useParams, useRouter } from 'next/navigation'

import {
  Box,
  Button,
  Card,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
  Tooltip,
  Typography,
  InputAdornment,
  Skeleton,
  Paper,
  Snackbar,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert
} from '@mui/material'
import { Plus, Trash2, Search, InspectionPanel } from 'lucide-react'

import { useInspectionTranslations } from '@/hooks/useInspectionTranslations'
import {
  getInspectionTemplatesPaged,
  deleteInspectionTemplate,
  type InspectionTemplateType,
  type InspectionTemplatesPagedResponse
} from '@/services/operations-safety-services/inspections'
import InspectionTemplateForm from '@/views/smss/module2/inspections/InspectionTemplateForm'

const DEFAULT_PAGE_SIZE = 10

const LoadingSkeleton = ({ rows = 5, columns = 6 }) => (
  <>
    {[...Array(rows)].map((_, i) => (
      <TableRow key={`skel-${i}`}>
        {[...Array(columns)].map((_, j) => (
          <TableCell key={`col-${j}`}>
            <Skeleton variant='text' animation='wave' height={24} width={j === 0 ? '80%' : '60%'} />
          </TableCell>
        ))}
        <TableCell>
          <Skeleton variant='circular' animation='wave' height={32} width={32} />
        </TableCell>
      </TableRow>
    ))}
  </>
)

export default function InspectionTemplatesPage() {
  const router = useRouter()
  const params = useParams()
  const lang = (Array.isArray(params?.lang) ? params.lang[0] : params?.lang) || 'en'
  const t = useInspectionTranslations()
  const tableRef = useRef<HTMLDivElement>(null)

  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  const [totalCount, setTotalCount] = useState(0)
  const [templates, setTemplates] = useState<InspectionTemplateType[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [isActiveFilter, setIsActiveFilter] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<InspectionTemplateType | null>(null)
  const [deleting, setDeleting] = useState(false)

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const debounceTimer = useRef<NodeJS.Timeout | null>(null)

  const showSnackbar = (message: string, severity: 'success' | 'error') =>
    setSnackbar({ open: true, message, severity })

  const fetchTemplates = useCallback(async () => {
    setLoading(true)

    try {
      const data: InspectionTemplatesPagedResponse = await getInspectionTemplatesPaged({
        Page: page + 1,
        PageSize: pageSize,
        SearchTerm: debouncedSearch || undefined,
        isActive: isActiveFilter || undefined,
        SortBy: 'createdAt',
        SortOrder: 'desc'
      })

      setTemplates(Array.isArray(data.items) ? data.items : [])
      setTotalCount(data.totalCount ?? 0)
    } catch {
      setTemplates([])
      setTotalCount(0)
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, debouncedSearch, isActiveFilter])

  useEffect(() => {
    fetchTemplates()
  }, [fetchTemplates])

  const handleSearchChange = (value: string) => {
    setSearchTerm(value)
    if (debounceTimer.current) clearTimeout(debounceTimer.current)
    debounceTimer.current = setTimeout(() => {
      setDebouncedSearch(value)
      setPage(0)
    }, 400)
  }

  const handleIsActiveChange = (value: string) => {
    setIsActiveFilter(value)
    setPage(0)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)

    try {
      await deleteInspectionTemplate(deleteTarget.id)
      setDeleteTarget(null)
      showSnackbar(t?.common?.deletedSuccessfully || 'Deleted successfully', 'success')
      fetchTemplates()
    } catch {
      showSnackbar(t?.common?.deleteFailed || 'Failed to delete', 'error')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Page Header */}
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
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
              <InspectionPanel style={{ width: 18, height: 18, color: 'var(--mui-palette-primary-main)' }} />
            </Box>
            <Typography variant='h5' fontWeight={700}>
              {t?.template?.manageTemplates || 'Inspection Templates'}
            </Typography>
          </Box>
          <Typography variant='body2' color='text.secondary' sx={{ ml: 6.25 }}>
            {t?.template?.manageTemplatesDesc || 'Create and manage inspection templates'}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <Button
            variant='outlined'
            color='secondary'
            startIcon={<span className='ri-list-check-2' style={{ fontSize: 16 }} />}
            onClick={() => router.push(`/${lang}/inspection-types`)}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 40, px: 2.5 }}
          >
            {t?.template?.types || 'Types'}
          </Button>
          <Button
            variant='outlined'
            color='secondary'
            startIcon={<span className='ri-survey-line' style={{ fontSize: 16 }} />}
            onClick={() => router.push(`/${lang}/inspection-checklists`)}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 40, px: 2.5 }}
          >
            {t?.template?.checklists || 'Checklists'}
          </Button>
          <Button
            variant='contained'
            startIcon={<Plus size={18} />}
            onClick={() => setFormOpen(true)}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 40, px: 2.5 }}
          >
            {t?.template?.addNew || 'Add New Template'}
          </Button>
        </Box>
      </Box>

      {/* Filter Bar */}
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <TextField
          size='small'
          placeholder={t?.common?.search || 'Search...'}
          value={searchTerm}
          onChange={e => handleSearchChange(e.target.value)}
          sx={{
            minWidth: 240,
            '& .MuiOutlinedInput-root': { borderRadius: '10px' }
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position='start'>
                <Search size={18} />
              </InputAdornment>
            )
          }}
        />
        <FormControl size='small' sx={{ minWidth: 160 }}>
          <InputLabel id='is-active-label'>{t?.template?.status || 'Status'}</InputLabel>
          <Select
            labelId='is-active-label'
            value={isActiveFilter}
            label={t?.template?.status || 'Status'}
            onChange={e => handleIsActiveChange(e.target.value)}
            sx={{ borderRadius: '10px' }}
          >
            <MenuItem value=''>{t?.common?.all || 'All'}</MenuItem>
            <MenuItem value='true'>{t?.common?.active || 'Active'}</MenuItem>
            <MenuItem value='false'>{t?.common?.inactive || 'Inactive'}</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Table */}
      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden', borderRadius: '14px' }}>
        <TableContainer
          component={Paper}
          elevation={0}
          ref={tableRef}
          sx={{
            overflowX: 'auto',
            '&::-webkit-scrollbar': { height: 6 },
            '&::-webkit-scrollbar-track': { bgcolor: 'transparent' },
            '&::-webkit-scrollbar-thumb': { bgcolor: 'divider', borderRadius: 3, transition: 'background-color 0.2s' },
            '&:hover::-webkit-scrollbar-thumb': { bgcolor: 'text.disabled' },
            scrollbarWidth: 'thin',
            scrollbarColor: 'var(--mui-palette-divider) transparent'
          }}
        >
          <Table sx={{ tableLayout: 'auto', minWidth: 900 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
                {[
                  { key: 'name', label: t?.template?.name || 'Name' },
                  { key: 'nameAr', label: t?.template?.nameAr || 'Name (AR)' },
                  { key: 'type', label: t?.template?.inspectionTypeLabel || 'Type' },
                  { key: 'checklist', label: t?.template?.checklistLabel || 'Checklist' },
                  { key: 'status', label: t?.common?.status || 'Status' },
                  { key: 'createdAt', label: t?.common?.createdAt || 'Created At' }
                ].map((col, index) => (
                  <TableCell
                    key={col.key}
                    sx={{
                      fontWeight: 700,
                      fontSize: '0.72rem',
                      textTransform: 'uppercase',
                      letterSpacing: 0.7,
                      color: 'text.secondary',
                      py: 1.5,
                      px: 2,
                      whiteSpace: 'nowrap',
                      ...(index === 0 && {
                        position: 'sticky',
                        left: 0,
                        zIndex: 2,
                        bgcolor: 'customColors.tableHeaderBg',
                        borderRight: '1px solid',
                        borderColor: 'divider'
                      })
                    }}
                  >
                    {col.label}
                  </TableCell>
                ))}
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
                    whiteSpace: 'nowrap',
                    width: 80,
                    position: 'sticky',
                    right: 0,
                    zIndex: 2,
                    bgcolor: 'customColors.tableHeaderBg',
                    borderLeft: '1px solid',
                    borderColor: 'divider'
                  }}
                >
                  {t?.common?.actions || 'Actions'}
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <LoadingSkeleton rows={pageSize} />
              ) : templates.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7}>
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                      {t?.common?.noResults || 'No data available'}
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                templates.map(tmpl => (
                  <TableRow key={tmpl.id} hover sx={{ '&:last-child td': { border: 0 }, transition: 'background-color 0.15s' }}>
                    <TableCell
                      sx={{
                        py: 2,
                        px: 2,
                        minWidth: 180,
                        verticalAlign: 'top',
                        position: 'sticky',
                        left: 0,
                        zIndex: 1,
                        bgcolor: 'background.paper',
                        borderRight: '1px solid',
                        borderColor: 'divider'
                      }}
                    >
                      <Typography variant='body2' fontWeight={600}>
                        {tmpl.name}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2, minWidth: 180, verticalAlign: 'top' }}>
                      <Typography variant='body2'>{tmpl.nameAr || '—'}</Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2, minWidth: 140, verticalAlign: 'top' }}>
                      <Typography variant='body2'>{tmpl.inspectionTypeNameAr || tmpl.inspectionTypeName}</Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2, minWidth: 160, verticalAlign: 'top' }}>
                      <Typography variant='body2'>{tmpl.checklistNameAr || tmpl.checklistName}</Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2, verticalAlign: 'top' }}>
                      <Chip
                        label={tmpl.isActive ? (t?.common?.active || 'Active') : (t?.common?.inactive || 'Inactive')}
                        color={tmpl.isActive ? 'success' : 'default'}
                        size='small'
                        variant='outlined'
                        sx={{ fontWeight: 600, fontSize: '0.7rem' }}
                      />
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2, minWidth: 140, verticalAlign: 'top' }}>
                      <Typography variant='body2' color='text.secondary'>
                        {tmpl.createdAt ? new Date(tmpl.createdAt).toLocaleDateString() : '—'}
                      </Typography>
                    </TableCell>
                    <TableCell
                      align='center'
                      sx={{
                        py: 2,
                        px: 2,
                        verticalAlign: 'top',
                        position: 'sticky',
                        right: 0,
                        zIndex: 1,
                        bgcolor: 'background.paper',
                        borderLeft: '1px solid',
                        borderColor: 'divider'
                      }}
                    >
                      <Tooltip title={t?.common?.delete || 'Delete'}>
                        <IconButton size='small' color='error' onClick={() => setDeleteTarget(tmpl)}>
                          <Trash2 size={16} />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component='div'
          count={totalCount}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={pageSize}
          onRowsPerPageChange={e => {
            setPageSize(parseInt(e.target.value, 10))
            setPage(0)
          }}
          rowsPerPageOptions={[5, 10, 25, 50]}
          sx={{
            borderTop: '1px solid',
            borderColor: 'divider',
            '& .MuiTablePagination-toolbar': { minHeight: 52 }
          }}
        />
      </Card>

      {/* Template Form Dialog */}
      <InspectionTemplateForm open={formOpen} setOpen={setFormOpen} onSuccess={fetchTemplates} />

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteTarget} onClose={() => !deleting && setDeleteTarget(null)} maxWidth='xs'>
        <DialogTitle>{t?.common?.confirmDeleteTitle || 'Confirm Delete'}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {t?.common?.confirmDeleteMessage || 'Are you sure you want to delete this template?'}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)} disabled={deleting}>
            {t?.common?.cancel || 'Cancel'}
          </Button>
          <Button color='error' variant='contained' onClick={handleDelete} disabled={deleting}>
            {deleting
              ? (t?.common?.deleting || 'Deleting...')
              : (t?.common?.delete || 'Delete')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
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
