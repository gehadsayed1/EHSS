'use client'

import { useEffect, useRef, useState } from 'react'

import { useRouter, useSearchParams } from 'next/navigation'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TablePagination from '@mui/material/TablePagination'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import MenuItem from '@mui/material/MenuItem'
import CircularProgress from '@mui/material/CircularProgress'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Switch from '@mui/material/Switch'
import Alert from '@mui/material/Alert'
import Snackbar from '@mui/material/Snackbar'
import Divider from '@mui/material/Divider'

import { getTemplates } from '@/services/reportService'
import { deleteTemplateAction, toggleTemplateAction } from '@/server/actions/reportActions'
import { toUiPage, toUrlPage, parsePage, parsePageSize, DEFAULT_PAGE_SIZE } from '@/lib/pagination'
import ExportButton from '@/components/shared/ExportButton'
import { reportTemplateExportColumns } from '@/utils/exportColumns'
import type { ReportTemplateListResponse, ReportTemplate } from '@/types/reports'
import AddTemplateModal from './AddTemplateModal'
import { useReportsTranslations } from '@/hooks/useReportsTranslations'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

const INPUT_HEIGHT = 40

const makeFieldSx = (active: boolean) => ({
  '& .MuiOutlinedInput-root': {
    height: INPUT_HEIGHT,
    overflow: 'hidden',
    borderRadius: '10px',
    bgcolor: active ? 'primary.lighter' : 'transparent',
    '& fieldset': {
      borderColor: active ? 'primary.light' : 'divider',
      borderWidth: active ? '2px' : '1.5px'
    },
    '&:hover fieldset': { borderColor: 'primary.light' },
    '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' }
  },
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem', py: 0 }
})

interface Props {
  initialData?: ReportTemplateListResponse
}

const ReportTemplatesView = ({ initialData }: Props) => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const t = useReportsTranslations()

  const [data, setData] = useState<ReportTemplate[]>(initialData?.items ?? [])
  const [totalRows, setTotalRows] = useState(initialData?.totalCount ?? 0)
  const [loading, setLoading] = useState(false)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [editTemplate, setEditTemplate] = useState<ReportTemplate | null>(null)

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const [page, setPage] = useState(() => toUiPage(parsePage(Object.fromEntries(searchParams))))
  const [pageSize, setPageSize] = useState(() => parsePageSize(Object.fromEntries(searchParams)))
  const [search, setSearch] = useState(() => searchParams.get('SearchTerm') || '')

  const [filterIsActive, setFilterIsActive] = useState<boolean | undefined>(() => {
    const raw = searchParams.get('isActive')

    if (raw === 'true') return true
    if (raw === 'false') return false
    
return undefined
  })

  const hasHydratedRef = useRef(initialData !== undefined)
  const prevInitialDataRef = useRef(initialData)

  const showSnackbar = (message: string, severity: 'success' | 'error') =>
    setSnackbar({ open: true, message, severity })

  useEffect(() => {
    if (initialData && initialData !== prevInitialDataRef.current) {
      prevInitialDataRef.current = initialData
      setData(initialData.items ?? [])
      setTotalRows(initialData.totalCount ?? 0)
      hasHydratedRef.current = false
    }
  }, [initialData])

  const fetchData = async () => {
    setLoading(true)

    try {
      const res = await getTemplates({
        Page: toUrlPage(page),
        PageSize: pageSize,
        SearchTerm: search || undefined,
        isActive: filterIsActive
      })

      setData(res.items ?? [])
      setTotalRows(res.totalCount ?? 0)
    } catch {
      setData([])
      setTotalRows(0)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (hasHydratedRef.current) {
      hasHydratedRef.current = false
      
return
    }

    fetchData()
  }, [page, pageSize, search, filterIsActive])

  useEffect(() => {
    if (hasHydratedRef.current) return
    const params = new URLSearchParams()

    if (search) params.set('SearchTerm', search)
    if (filterIsActive !== undefined) params.set('isActive', String(filterIsActive))
    if (page > 0) params.set('page', String(toUrlPage(page)))
    if (pageSize !== DEFAULT_PAGE_SIZE) params.set('pageSize', String(pageSize))
    router.replace(`?${params.toString()}`, { scroll: false })
  }, [search, filterIsActive, page, pageSize])

  const activeFilterCount = (search ? 1 : 0) + (filterIsActive !== undefined ? 1 : 0)

  const handleToggle = async (id: string, currentIsActive: boolean) => {
    setTogglingId(id)
    setData(prev => prev.map(tmpl => (tmpl.id === id ? { ...tmpl, isActive: !tmpl.isActive } : tmpl)))
    const result = await toggleTemplateAction(id, !currentIsActive)

    if (!result.success) {
      setData(prev => prev.map(tmpl => (tmpl.id === id ? { ...tmpl, isActive: currentIsActive } : tmpl)))
      showSnackbar(result.error ?? t?.templates?.snackbar?.toggleFailed ?? 'Failed to toggle template', 'error')
    } else {
      showSnackbar(t?.templates?.snackbar?.toggleSuccess ?? 'Template updated', 'success')
    }

    setTogglingId(null)
  }

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    const result = await deleteTemplateAction(id)

    if (result.success) {
      showSnackbar(t?.templates?.snackbar?.deleted ?? 'Template deleted', 'success')
      fetchData()
    } else {
      showSnackbar(result.error ?? t?.templates?.snackbar?.deleteFailed ?? 'Failed to delete template', 'error')
    }

    setDeletingId(null)
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Page header */}
      <Box
        sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: '10px',
              bgcolor: '#775DD015',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <i className='ri-file-settings-line' style={{ fontSize: 18, color: '#775DD0' }} />
          </Box>
          <Box>
            <Typography variant='h5' fontWeight={700}>
              {t?.templates?.title ?? 'Report Templates'}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {totalRows} {t?.templates?.subtitle ?? 'templates'}
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
          <PermissionGate permission={PERMISSIONS.REPORTS.MANAGE}>
            <Button
              variant='contained'
              startIcon={<i className='ri-add-line' />}
              onClick={() => {
                setEditTemplate(null)
                setModalOpen(true)
              }}
              sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 40, px: 2.5 }}
            >
              {t?.templates?.addButton ?? 'New Template'}
            </Button>
          </PermissionGate>
          <ExportButton
            fetcher={() => getTemplates({ Page: 1, PageSize: 10000 }).then(r => r.items)}
            columns={reportTemplateExportColumns}
            filename="Report_Templates"
            sheetName="Templates"
            title="Report Templates"
            langValue={document.documentElement.lang}
            permission={PERMISSIONS.EXPORT.ANY}
          />
        </Box>
      </Box>

      {/* Filter bar */}
      <Box
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: '14px',
          bgcolor: 'background.paper',
          overflow: 'hidden'
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 2.5,
            py: 1.25,
            borderBottom: '1px solid',
            borderColor: 'divider',
            bgcolor: 'action.hover'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <i className='ri-filter-3-line' style={{ fontSize: 15, opacity: 0.6 }} />
            <Typography
              variant='caption'
              fontWeight={700}
              color='text.secondary'
              sx={{ textTransform: 'uppercase', letterSpacing: 0.6 }}
            >
              {'Filters'}
            </Typography>
            {activeFilterCount > 0 && (
              <Chip
                label={activeFilterCount}
                size='small'
                color='primary'
                sx={{ height: 18, fontSize: '0.7rem', fontWeight: 700, '& .MuiChip-label': { px: 0.75 } }}
              />
            )}
          </Box>
          {activeFilterCount > 0 && (
            <Button
              size='small'
              variant='text'
              onClick={() => {
                setSearch('')
                setFilterIsActive(undefined)
                setPage(0)
              }}
              sx={{
                fontSize: '0.75rem',
                color: 'error.main',
                py: 0.25,
                px: 1,
                minWidth: 0,
                borderRadius: '6px',
                '&:hover': { bgcolor: 'error.lighter' }
              }}
            >
              {'Clear all'}
            </Button>
          )}
        </Box>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', px: 2.5, py: 2 }}>
          <Box sx={{ flex: 1, minWidth: 200 }}>
            <Typography variant='caption' fontWeight={600} color='text.secondary' sx={{ display: 'block', mb: 0.75 }}>
              {'Search'}
            </Typography>
            <TextField
              size='small'
              fullWidth
              placeholder={t?.templates?.searchPlaceholder ?? 'Search templates…'}
              value={search}
              onChange={e => {
                setSearch(e.target.value)
                setPage(0)
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start'>
                    <i className='ri-search-line' style={{ fontSize: 15, opacity: 0.45 }} />
                  </InputAdornment>
                ),
                endAdornment: search ? (
                  <InputAdornment position='end'>
                    <IconButton size='small' onClick={() => setSearch('')} edge='end' sx={{ p: 0.25 }}>
                      <i className='ri-close-line' style={{ fontSize: 14 }} />
                    </IconButton>
                  </InputAdornment>
                ) : undefined
              }}
              sx={makeFieldSx(!!search)}
            />
          </Box>
          <Box sx={{ minWidth: 160 }}>
            <Typography variant='caption' fontWeight={600} color='text.secondary' sx={{ display: 'block', mb: 0.75 }}>
              {t?.templates?.columns?.status ?? 'Status'}
            </Typography>
            <TextField
              select
              size='small'
              fullWidth
              value={filterIsActive === undefined ? '' : String(filterIsActive)}
              onChange={e => {
                const v = e.target.value

                setFilterIsActive(v === '' ? undefined : v === 'true')
                setPage(0)
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start'>
                    <i className='ri-checkbox-circle-line' style={{ fontSize: 15, opacity: 0.45 }} />
                  </InputAdornment>
                )
              }}
              sx={makeFieldSx(filterIsActive !== undefined)}
            >
              <MenuItem value=''>{'All'}</MenuItem>
              <MenuItem value='true'>{t?.common?.active ?? 'Active'}</MenuItem>
              <MenuItem value='false'>{t?.common?.inactive ?? 'Inactive'}</MenuItem>
            </TextField>
          </Box>
        </Box>
        {activeFilterCount > 0 && (
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', px: 2.5, pb: 1.5, pt: 0 }}>
            {search && (
              <Chip
                size='small'
                label={`Search: "${search}"`}
                onDelete={() => setSearch('')}
                color='primary'
                variant='outlined'
                sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
              />
            )}
            {filterIsActive !== undefined && (
              <Chip
                size='small'
                label={`${t?.templates?.columns?.status ?? 'Status'}: ${filterIsActive ? (t?.common?.active ?? 'Active') : (t?.common?.inactive ?? 'Inactive')}`}
                onDelete={() => setFilterIsActive(undefined)}
                color='primary'
                variant='outlined'
                sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
              />
            )}
          </Box>
        )}
      </Box>

      {/* Table */}
      <Card
        elevation={0}
        sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px', overflow: 'hidden' }}
      >
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress size={36} />
          </Box>
        ) : data.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <i className='ri-file-settings-line' style={{ fontSize: 48, opacity: 0.2 }} />
            <Typography variant='h6' color='text.secondary' sx={{ mt: 2 }}>
              {t?.templates?.noItems ?? 'No templates found'}
            </Typography>
          </Box>
        ) : (
          <>
            <TableContainer sx={{ overflowX: 'auto', scrollbarWidth: 'thin' }}>
              <Table sx={{ tableLayout: 'auto', minWidth: 900 }}>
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
                        px: 2,
                        whiteSpace: 'nowrap',
                        position: 'sticky',
                        left: 0,
                        zIndex: 2,
                        bgcolor: 'customColors.tableHeaderBg',
                        borderRight: '1px solid',
                        borderColor: 'divider'
                      }}
                    >
                      {t?.templates?.columns?.name ?? 'Name'}
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 700,
                        fontSize: '0.72rem',
                        textTransform: 'uppercase',
                        letterSpacing: 0.7,
                        color: 'text.secondary',
                        py: 1.5,
                        px: 2,
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {t?.templates?.columns?.type ?? 'Type'}
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 700,
                        fontSize: '0.72rem',
                        textTransform: 'uppercase',
                        letterSpacing: 0.7,
                        color: 'text.secondary',
                        py: 1.5,
                        px: 2,
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {t?.templates?.columns?.parameters ?? 'Parameters'}
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 700,
                        fontSize: '0.72rem',
                        textTransform: 'uppercase',
                        letterSpacing: 0.7,
                        color: 'text.secondary',
                        py: 1.5,
                        px: 2,
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {t?.templates?.columns?.status ?? 'Status'}
                    </TableCell>
                    <TableCell
                      align='right'
                      sx={{
                        fontWeight: 700,
                        fontSize: '0.72rem',
                        textTransform: 'uppercase',
                        letterSpacing: 0.7,
                        color: 'text.secondary',
                        py: 1.5,
                        px: 2,
                        whiteSpace: 'nowrap',
                        width: 100,
                        position: 'sticky',
                        right: 0,
                        zIndex: 2,
                        bgcolor: 'customColors.tableHeaderBg',
                        borderLeft: '1px solid',
                        borderColor: 'divider'
                      }}
                    >
                      {t?.templates?.columns?.actions ?? 'Actions'}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data.map(row => (
                    <TableRow key={row.id} hover sx={{ '&:last-child td': { border: 0 } }}>
                      <TableCell
                        sx={{
                          py: 2,
                          px: 2,
                          position: 'sticky',
                          left: 0,
                          zIndex: 1,
                          bgcolor: 'background.paper',
                          borderRight: '1px solid',
                          borderColor: 'divider'
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                          <i
                            className='ri-file-settings-line'
                            style={{ fontSize: 13, color: '#775DD0', opacity: 0.8 }}
                          />
                          <Box>
                            <Typography variant='body2' fontWeight={600}>
                              {row.name}
                            </Typography>
                            {row.description && (
                              <Typography variant='caption' color='text.secondary'>
                                {row.description}
                              </Typography>
                            )}
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ py: 2, px: 2 }}>
                        <Typography variant='body2' color='text.secondary'>
                          {row.typeName}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ py: 2, px: 2 }}>
                        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                          {row.requiredParameters?.map(p => (
                            <Chip
                              key={p}
                              label={p}
                              size='small'
                              variant='outlined'
                              sx={{ fontSize: '0.65rem', height: 20 }}
                            />
                          ))}
                        </Box>
                      </TableCell>
                      <TableCell sx={{ py: 2, px: 2 }}>
                        <PermissionGate permission={PERMISSIONS.REPORTS.MANAGE}>
                          <Switch
                            checked={row.isActive}
                            onChange={() => handleToggle(row.id, row.isActive)}
                            disabled={togglingId === row.id}
                            size='small'
                            color='success'
                          />
                        </PermissionGate>
                      </TableCell>
                      <TableCell
                        align='right'
                        sx={{
                          py: 2,
                          px: 1,
                          position: 'sticky',
                          right: 0,
                          zIndex: 1,
                          bgcolor: 'background.paper',
                          borderLeft: '1px solid',
                          borderColor: 'divider'
                        }}
                        onClick={e => e.stopPropagation()}
                      >
                        <PermissionGate permission={PERMISSIONS.REPORTS.MANAGE}>
                          <Tooltip title={t?.common?.edit ?? 'Edit'} arrow>
                            <IconButton
                              size='small'
                              sx={{ color: 'warning.main' }}
                              onClick={() => {
                                setEditTemplate(row)
                                setModalOpen(true)
                              }}
                            >
                              <i className='ri-edit-line' style={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                        </PermissionGate>
                        <PermissionGate permission={PERMISSIONS.REPORTS.MANAGE}>
                          <Tooltip title={t?.common?.delete ?? 'Delete'} arrow>
                            <IconButton
                              size='small'
                              sx={{ color: 'error.main' }}
                              onClick={() => handleDelete(row.id)}
                              disabled={deletingId === row.id}
                            >
                              {deletingId === row.id ? (
                                <CircularProgress size={14} color='inherit' />
                              ) : (
                                <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                              )}
                            </IconButton>
                          </Tooltip>
                        </PermissionGate>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <Divider />
            <TablePagination
              component='div'
              count={totalRows}
              page={page}
              rowsPerPage={pageSize}
              rowsPerPageOptions={[5, 10, 25, 50]}
              onPageChange={(_, p) => setPage(p)}
              onRowsPerPageChange={e => {
                setPageSize(Number(e.target.value))
                setPage(0)
              }}
              sx={{ borderTop: 0 }}
            />
          </>
        )}
      </Card>

      <AddTemplateModal
        open={modalOpen}
        template={editTemplate}
        onClose={() => setModalOpen(false)}
        onSuccess={() => {
          setModalOpen(false)
          fetchData()
          showSnackbar(
            editTemplate
              ? (t?.templates?.snackbar?.updated ?? 'Template updated')
              : (t?.templates?.snackbar?.created ?? 'Template created'),
            'success'
          )
        }}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar(s => ({ ...s, open: false }))}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default ReportTemplatesView
