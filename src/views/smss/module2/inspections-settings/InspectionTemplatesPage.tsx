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
  Grid,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Tooltip,
  Typography,
  Skeleton,
  Paper,
  Snackbar,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert,
  Divider
} from '@mui/material'
import { Plus, Trash2, InspectionPanel, Eye, SquarePen, Form, Settings, CalendarRange } from 'lucide-react'

import { useInspectionTranslations } from '@/hooks/useInspectionTranslations'
import {
  getInspectionTemplatesPaged,
  deleteInspectionTemplate,
  type InspectionTemplateType,
  type InspectionTemplatesPagedResponse
} from '@/services/operations-safety-services/inspections'
import FilterContainer from '@/components/ssmsComponents/FilterContainer'
import InspectionTemplateForm from '@/views/smss/module2/inspections/InspectionTemplateForm'
import ExportButton from '@/components/shared/ExportButton'
import { inspTemplateExportColumns } from '@/utils/exportColumns'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

const DEFAULT_PAGE_SIZE = 10

const SectionHeader = ({
  icon,
  color,
  title,
  subtitle
}: {
  icon: React.ReactNode
  color: string
  title: string
  subtitle: string
}) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
    <Box
      sx={{
        width: 40,
        height: 40,
        borderRadius: '10px',
        background: `linear-gradient(135deg, ${color}, ${color}dd)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0
      }}
    >
      {icon}
    </Box>
    <Box>
      <Typography variant='h6' fontWeight={600}>
        {title}
      </Typography>
      <Typography variant='body2' color='text.secondary' sx={{ mt: 0.25 }}>
        {subtitle}
      </Typography>
    </Box>
  </Box>
)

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
  const [editTarget, setEditTarget] = useState<InspectionTemplateType | null>(null)
  const [viewTarget, setViewTarget] = useState<InspectionTemplateType | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<InspectionTemplateType | null>(null)
  const [deleting, setDeleting] = useState(false)

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const activeFilterCount = (searchTerm ? 1 : 0) + (isActiveFilter ? 1 : 0)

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
          <PermissionGate permission={PERMISSIONS.INSPECTIONS.CHECKLISTS_MANAGE}>
            <Button
              variant='contained'
              startIcon={<Plus size={18} />}
              onClick={() => setFormOpen(true)}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                borderRadius: '12px',
                height: 40,
                px: 2.5,
                background: 'linear-gradient(135deg, var(--mui-palette-primary-light), var(--mui-palette-primary-dark))',
                boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel) / 0.35)',
                '&:hover': { boxShadow: '0 6px 16px rgba(var(--mui-palette-primary-mainChannel) / 0.45)' }
              }}
            >
              {t?.template?.addNew || 'Add New Template'}
            </Button>
          </PermissionGate>
          <ExportButton
            fetcher={() => getInspectionTemplatesPaged({ Page: 1, PageSize: 10000, SortBy: 'createdAt', SortOrder: 'desc' }).then(r => r.items)}
            columns={inspTemplateExportColumns}
            filename="Inspection_Templates"
            sheetName="Templates"
            title="Inspection Templates"
            langValue={lang}
            permission={PERMISSIONS.EXPORT.ANY}
          />
        </Box>
      </Box>

      <FilterContainer
        searchValue={searchTerm}
        onSearchChange={handleSearchChange}
        searchPlaceholder={t?.common?.search || 'Search...'}
        onRefresh={fetchTemplates}
        loading={loading}
        activeFilterCount={activeFilterCount}
        onClearAll={() => {
          setSearchTerm('')
          setDebouncedSearch('')
          setIsActiveFilter('')
        }}
        filtersLabel={t?.table?.filter?.label || 'Filters'}
        clearAllLabel={t?.table?.filter?.clearAll || 'Clear all'}
        refreshLabel={t?.common?.refresh || 'Refresh'}
      >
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
      </FilterContainer>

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
                      <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                        <Tooltip title={t?.common?.view || 'View'}>
                          <IconButton size='small' color='info' onClick={() => setViewTarget(tmpl)}>
                            <Eye size={16} />
                          </IconButton>
                        </Tooltip>
                        <PermissionGate permission={PERMISSIONS.INSPECTIONS.CHECKLISTS_MANAGE}>
                          <Tooltip title={t?.common?.edit || 'Edit'} arrow>
                            <IconButton size='small' color='primary' onClick={() => setEditTarget(tmpl)}>
                              <i className='ri-edit-line' style={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                        </PermissionGate>
                        <PermissionGate permission={PERMISSIONS.INSPECTIONS.CHECKLISTS_MANAGE}>
                          <Tooltip title={t?.common?.delete || 'Delete'}>
                            <IconButton size='small' color='error' onClick={() => setDeleteTarget(tmpl)}>
                              <Trash2 size={16} />
                            </IconButton>
                          </Tooltip>
                        </PermissionGate>
                      </Box>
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

      {/* Template Add Form Dialog */}
      <InspectionTemplateForm
        open={formOpen}
        setOpen={setFormOpen}
        mode='add'
        onSuccess={fetchTemplates}
      />

      {/* Template Edit Form Dialog */}
      <InspectionTemplateForm
        open={!!editTarget}
        setOpen={(open: boolean) => { if (!open) setEditTarget(null) }}
        mode='edit'
        initialData={editTarget}
        onSuccess={fetchTemplates}
      />

      {/* View Detail Dialog */}
      <Dialog
        open={!!viewTarget}
        onClose={() => setViewTarget(null)}
        maxWidth='md'
        fullWidth
        scroll='body'
        PaperProps={{
          sx: {
            borderRadius: '14px',
            boxShadow: theme =>
              theme.palette.mode === 'dark'
                ? '0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.06)'
                : '0 24px 64px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.04)',
            overflow: 'hidden',
            bgcolor: 'background.paper'
          }
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 2,
            p: 4,
            borderBottom: '1px solid',
            borderColor: 'divider',
            bgcolor: theme =>
              theme.palette.mode === 'dark'
                ? 'rgba(var(--mui-palette-background-defaultChannel) / 0.4)'
                : 'rgba(var(--mui-palette-background-defaultChannel) / 0.6)'
          }}
        >
          <Box
            sx={{
              width: 52,
              height: 52,
              borderRadius: '14px',
              background: 'linear-gradient(135deg, var(--mui-palette-info-light), var(--mui-palette-info-dark))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: '0 4px 12px rgba(var(--mui-palette-info-mainChannel) / 0.35)'
            }}
          >
            <InspectionPanel className='w-7 h-7 text-white' />
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant='h4' fontWeight={700} sx={{ lineHeight: 1.2 }}>
              {viewTarget?.name}
            </Typography>
            <Typography variant='body1' color='text.secondary' sx={{ mt: 0.5 }}>
              {t?.template?.manageTemplatesDesc || 'Template details overview'}
            </Typography>
          </Box>
        </Box>
        <DialogContent sx={{ p: 0 }}>
          <Box sx={{ p: 4 }}>
            {viewTarget && (
              <>
                {/* Basic Information Section */}
                <Box sx={{ mb: 4 }}>
                  <SectionHeader
                    icon={<Form className='w-5 h-5 text-white' />}
                    color='var(--mui-palette-info-main)'
                    title={t?.form?.sections?.basicInfo || 'Basic Information'}
                    subtitle={t?.form?.sections?.basicInfoDesc || 'Template name and description'}
                  />
                  <Grid container spacing={3}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant='caption' color='text.secondary' fontWeight={600} display='block' sx={{ mb: 0.5 }}>
                        {t?.template?.nameAr || 'Name (AR)'}
                      </Typography>
                      <Typography variant='body1' fontWeight={500}>
                        {viewTarget.nameAr || '—'}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant='caption' color='text.secondary' fontWeight={600} display='block' sx={{ mb: 0.5 }}>
                        {t?.template?.name || 'Name'}
                      </Typography>
                      <Typography variant='body1' fontWeight={500}>
                        {viewTarget.name}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <Typography variant='caption' color='text.secondary' fontWeight={600} display='block' sx={{ mb: 0.5 }}>
                        {t?.template?.descriptionAr || 'Description (AR)'}
                      </Typography>
                      <Typography variant='body2' color='text.secondary'>
                        {viewTarget.descriptionAr || '—'}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <Typography variant='caption' color='text.secondary' fontWeight={600} display='block' sx={{ mb: 0.5 }}>
                        {t?.template?.description || 'Description'}
                      </Typography>
                      <Typography variant='body2' color='text.secondary'>
                        {viewTarget.description || '—'}
                      </Typography>
                    </Grid>
                  </Grid>
                </Box>

                <Divider sx={{ my: 4 }} />

                {/* Configuration Section */}
                <Box sx={{ mb: 4 }}>
                  <SectionHeader
                    icon={<Settings className='w-5 h-5 text-white' />}
                    color='var(--mui-palette-warning-main)'
                    title={t?.form?.sections?.configuration || 'Configuration'}
                    subtitle={t?.form?.sections?.configurationDesc || 'Inspection type and checklist assignment'}
                  />
                  <Grid container spacing={3}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant='caption' color='text.secondary' fontWeight={600} display='block' sx={{ mb: 0.5 }}>
                        {t?.template?.inspectionTypeLabel || 'Inspection Type'}
                      </Typography>
                      <Typography variant='body1' fontWeight={500}>
                        {viewTarget.inspectionTypeNameAr || viewTarget.inspectionTypeName}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant='caption' color='text.secondary' fontWeight={600} display='block' sx={{ mb: 0.5 }}>
                        {t?.template?.checklistLabel || 'Checklist'}
                      </Typography>
                      <Typography variant='body1' fontWeight={500}>
                        {viewTarget.checklistNameAr || viewTarget.checklistName}
                      </Typography>
                    </Grid>
                  </Grid>
                </Box>

                <Divider sx={{ my: 4 }} />

                {/* Status & Metadata Section */}
                <Box>
                  <SectionHeader
                    icon={<CalendarRange className='w-5 h-5 text-white' />}
                    color='var(--mui-palette-success-main)'
                    title={t?.common?.status || 'Status & Metadata'}
                    subtitle='Template status and creation information'
                  />
                  <Grid container spacing={3}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant='caption' color='text.secondary' fontWeight={600} display='block' sx={{ mb: 0.5 }}>
                        {t?.common?.status || 'Status'}
                      </Typography>
                      <Chip
                        label={viewTarget.isActive ? (t?.common?.active || 'Active') : (t?.common?.inactive || 'Inactive')}
                        color={viewTarget.isActive ? 'success' : 'default'}
                        size='small'
                        variant='outlined'
                        sx={{ fontWeight: 600, fontSize: '0.7rem' }}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant='caption' color='text.secondary' fontWeight={600} display='block' sx={{ mb: 0.5 }}>
                        {t?.common?.createdAt || 'Created At'}
                      </Typography>
                      <Typography variant='body1' fontWeight={500}>
                        {viewTarget.createdAt ? new Date(viewTarget.createdAt).toLocaleDateString() : '—'}
                      </Typography>
                    </Grid>
                  </Grid>
                </Box>
              </>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', p: 3, borderTop: '1px solid', borderColor: 'divider' }}>
          <Button
            onClick={() => setViewTarget(null)}
            variant='contained'
            color='secondary'
            sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600, px: 4 }}
          >
            {t?.common?.close || 'Close'}
          </Button>
        </DialogActions>
      </Dialog>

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
