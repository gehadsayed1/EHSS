'use client'

/**
 * Reports List — client container.
 *
 * Displays generated reports with pagination, search, and download.
 * Hydrates from SSR initialData; subsequent filter changes use axiosInstance.
 */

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
import Alert from '@mui/material/Alert'
import Snackbar from '@mui/material/Snackbar'
import Divider from '@mui/material/Divider'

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

import type { Locale } from '@configs/i18n'
import { useLocale } from '@/app/[lang]/(modules)/risk-management/_context/LocaleContext'
import { getReports , triggerBlobDownloadAndOpen } from '@/services/reportService'
import { deleteReportAction } from '@/server/actions/reportActions'

import { generateReport } from '@/services/reportExecutionEngine'
import { mapApiTypeToReportCode } from '@/utils/reportTypeMapper'
import { toUiPage, toUrlPage, parsePage, parsePageSize, DEFAULT_PAGE_SIZE } from '@/lib/pagination'
import ExportButton from '@/components/shared/ExportButton'
import { reportExportColumns } from '@/utils/exportColumns'
import type { ReportListResponse, ReportListItemDTO } from '@/types/reports'
            import { useReportsTranslations } from '@/hooks/useReportsTranslations'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

interface Props {
  initialData?: ReportListResponse
}

const FORMAT_COLORS: Record<number, string> = { 0: '#FF4560', 1: '#00E396', 2: '#008FFB' }
const FORMAT_LABELS: Record<number, string> = { 0: 'PDF', 1: 'Excel', 2: 'CSV' }

const ReportsListView = ({ initialData }: Props) => {
  const router = useRouter()
  const locale = useLocale()
  const searchParams = useSearchParams()
  const t = useReportsTranslations()

  const [data, setData] = useState<ReportListItemDTO[]>(initialData?.items ?? [])
  const [totalRows, setTotalRows] = useState(initialData?.totalCount ?? 0)
  const [loading, setLoading] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [downloadingId, setDownloadingId] = useState<string | null>(null)

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const [page, setPage] = useState(() => toUiPage(parsePage(Object.fromEntries(searchParams))))
  const [pageSize, setPageSize] = useState(() => parsePageSize(Object.fromEntries(searchParams)))

  const [filterType, setFilterType] = useState(() => {
    const raw = searchParams.get('type')

    
return raw && raw !== '' ? Number(raw) : undefined
  })

  const [filterFrom, setFilterFrom] = useState(() => searchParams.get('from') || '')
  const [filterTo, setFilterTo] = useState(() => searchParams.get('to') || '')

  const [typeOptions, setTypeOptions] = useState<{ value: number; label: string }[]>(() => {
    if (!initialData?.items) return []
    const seen = new Set<number>()

    
return initialData.items
      .filter(r => r.type !== undefined && !seen.has(r.type) && seen.add(r.type))
      .map(r => ({ value: r.type, label: r.typeName }))
  })

  const extractTypes = (items: ReportListItemDTO[]) => {
    const seen = new Set<number>()

    const fresh = items
      .filter(r => r.type !== undefined && !seen.has(r.type) && seen.add(r.type))
      .map(r => ({ value: r.type, label: r.typeName }))

    setTypeOptions(prev => {
      const merged = new Map<number, string>()

      ;[...prev, ...fresh].forEach(o => merged.set(o.value, o.label))
      
return Array.from(merged, ([value, label]) => ({ value, label }))
    })
  }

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
      const res = await getReports({
        Page: toUrlPage(page),
        PageSize: pageSize,
        type: filterType,
        from: filterFrom || undefined,
        to: filterTo || undefined
      })

      setData(res.items ?? [])
      setTotalRows(res.totalCount ?? 0)
      if (res.items) extractTypes(res.items)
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
  }, [page, pageSize, filterType, filterFrom, filterTo])

  // URL sync
  useEffect(() => {
    if (hasHydratedRef.current) return
    const params = new URLSearchParams()

    if (filterType !== undefined) params.set('type', String(filterType))
    if (filterFrom) params.set('from', filterFrom)
    if (filterTo) params.set('to', filterTo)
    if (page > 0) params.set('page', String(toUrlPage(page)))
    if (pageSize !== DEFAULT_PAGE_SIZE) params.set('pageSize', String(pageSize))
    router.replace(`?${params.toString()}`, { scroll: false })
  }, [filterType, filterFrom, filterTo, page, pageSize])

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    const result = await deleteReportAction(id)

    if (result.success) {
      showSnackbar(t?.list?.snackbar?.deleted ?? 'Report deleted', 'success')
      fetchData()
    } else {
      showSnackbar(result.error ?? t?.list?.snackbar?.deleteFailed ?? 'Failed to delete report', 'error')
    }

    setDeletingId(null)
  }

  const handleDownload = async (row: ReportListItemDTO) => {
    setDownloadingId(row.id)

    try {
      if (row.fileUrl) {
        const a = document.createElement('a')

        a.href = row.fileUrl
        a.target = '_blank'
        a.rel = 'noopener noreferrer'
        a.download = `${row.title || row.typeName}.${['pdf', 'xlsx', 'csv'][row.format] ?? 'xlsx'}`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        showSnackbar(t?.list?.snackbar?.downloaded ?? 'Report downloaded successfully', 'success')
        
return
      }

      const reportCode = mapApiTypeToReportCode(row.type)

      const { blob, extension } = await generateReport({
        reportCode,
        apiType: reportCode ? undefined : row.type,
        format: row.format,
        title: row.title,
        parameters: {
          StartDate: row.startDate,
          EndDate: row.endDate,
          DepartmentId: row.departmentId,
          LocationId: row.locationId
        }
      })

      const baseName = row.reportNumber || row.title || row.typeName

      triggerBlobDownloadAndOpen(blob, `${baseName}.${extension}`)
      showSnackbar(t?.list?.snackbar?.downloaded ?? 'Report downloaded successfully', 'success')
    } catch (err) {
      const msg = err instanceof Error ? err.message : (t?.list?.snackbar?.downloadFailed ?? 'Failed to download report')

      showSnackbar(msg, 'error')
    } finally {
      setDownloadingId(null)
    }
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }} suppressHydrationWarning>
      {/* Header */}
      <Box
        sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: '10px',
              bgcolor: '#008FFB15',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <i className='ri-file-list-3-line' style={{ fontSize: 18, color: '#008FFB' }} />
          </Box>
          <Box>
            <Typography variant='h5' fontWeight={700}>
              {t?.list?.title ?? 'Generated Reports'}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {totalRows} {t?.list?.subtitle ?? 'reports total'}
            </Typography>
          </Box>
          <ExportButton
            fetcher={async () => {
              const { default: axiosInstance } = await import('@/libs/axios')
              const { ENDPOINT_PATHS } = await import('@/configs/endpointPaths')
              const res = await axiosInstance.get(`${ENDPOINT_PATHS.reports.list}?Page=1&PageSize=10000`)
              return res.data?.items ?? []
            }}
            columns={reportExportColumns}
            filename="Generated_Reports"
            sheetName="Reports"
            title="Generated Reports"
          />
        </Box>
      </Box>

      {/* Filters */}
      <Box
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: '14px',
          bgcolor: 'background.paper',
          overflow: 'hidden'
        }}
      >
        {/* Header bar */}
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
            {(filterType !== undefined || filterFrom || filterTo) ? (
              <Chip
                label={[filterType !== undefined, !!filterFrom, !!filterTo].filter(Boolean).length}
                size='small'
                color='primary'
                sx={{ height: 18, fontSize: '0.7rem', fontWeight: 700, '& .MuiChip-label': { px: 0.75 } }}
              />
            ) : null}
          </Box>
          {(filterType !== undefined || filterFrom || filterTo) && (
            <Button
              size='small'
              variant='text'
              onClick={() => {
                setFilterType(undefined)
                setFilterFrom('')
                setFilterTo('')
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
              {t?.list?.clearFilters ?? 'Clear all'}
            </Button>
          )}
        </Box>

        {/* Filter fields */}
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'flex-end', px: 2.5, py: 2 }}>
          <Box sx={{ minWidth: 180 }}>
            <Typography variant='caption' fontWeight={600} color='text.secondary' sx={{ display: 'block', mb: 0.75 }}>
              {t?.list?.typeFilter ?? 'Report Type'}
            </Typography>
            <TextField
              select
              size='small'
              fullWidth
              value={filterType ?? ''}
              onChange={e => {
                setFilterType(e.target.value !== '' ? Number(e.target.value) : undefined)
                setPage(0)
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start'>
                    <i className='ri-file-list-3-line' style={{ fontSize: 15, opacity: 0.45 }} />
                  </InputAdornment>
                )
              }}
              sx={makeFieldSx(filterType !== undefined)}
            >
              <MenuItem value=''>{t?.list?.allTypes ?? 'All Types'}</MenuItem>
              {typeOptions.map(o => (
                <MenuItem key={o.value} value={o.value}>
                  {o.label}
                </MenuItem>
              ))}
            </TextField>
          </Box>
          <Box sx={{ minWidth: 160 }}>
            <Typography variant='caption' fontWeight={600} color='text.secondary' sx={{ display: 'block', mb: 0.75 }}>
              {t?.list?.fromDate ?? 'From Date'}
            </Typography>
            <TextField
              size='small'
              fullWidth
              type='date'
              value={filterFrom}
              onChange={e => {
                setFilterFrom(e.target.value)
                setPage(0)
              }}
              InputLabelProps={{ shrink: true }}
              sx={makeFieldSx(!!filterFrom)}
            />
          </Box>
          <Box sx={{ minWidth: 160 }}>
            <Typography variant='caption' fontWeight={600} color='text.secondary' sx={{ display: 'block', mb: 0.75 }}>
              {t?.list?.toDate ?? 'To Date'}
            </Typography>
            <TextField
              size='small'
              fullWidth
              type='date'
              value={filterTo}
              onChange={e => {
                setFilterTo(e.target.value)
                setPage(0)
              }}
              InputLabelProps={{ shrink: true }}
              sx={makeFieldSx(!!filterTo)}
            />
          </Box>
        </Box>

        {/* Active filter chips */}
        {(filterType !== undefined || filterFrom || filterTo) && (
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', px: 2.5, pb: 1.5, pt: 0 }}>
            {filterType !== undefined && (
              <Chip
                size='small'
                label={`${t?.list?.typeFilter ?? 'Type'}: ${typeOptions.find(o => o.value === filterType)?.label ?? filterType}`}
                onDelete={() => setFilterType(undefined)}
                color='primary'
                variant='outlined'
                sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
              />
            )}
            {filterFrom && (
              <Chip
                size='small'
                label={`${t?.list?.fromDate ?? 'From'}: ${filterFrom}`}
                onDelete={() => setFilterFrom('')}
                color='primary'
                variant='outlined'
                sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
              />
            )}
            {filterTo && (
              <Chip
                size='small'
                label={`${t?.list?.toDate ?? 'To'}: ${filterTo}`}
                onDelete={() => setFilterTo('')}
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
            <i className='ri-file-search-line' style={{ fontSize: 48, opacity: 0.2 }} />
            <Typography variant='h6' color='text.secondary' sx={{ mt: 2 }}>
              {t?.list?.noItems ?? 'No reports found'}
            </Typography>
            <Typography variant='body2' color='text.disabled'>
              {t?.list?.noItemsHint ?? 'Generate your first report to see it here'}
            </Typography>
          </Box>
        ) : (
          <>
            <TableContainer>
              <Table>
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
                      {'Report #'}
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
                      {t?.list?.columns?.title ?? 'Title'}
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
                      {t?.list?.columns?.type ?? 'Type'}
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
                      {t?.list?.columns?.format ?? 'Format'}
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
                      {t?.list?.columns?.department ?? 'Department'}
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
                      {t?.list?.columns?.created ?? 'Created'}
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
                      {t?.list?.columns?.createdBy ?? 'Created By'}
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
                        width: 80,
                        position: 'sticky',
                        right: 0,
                        zIndex: 2,
                        bgcolor: 'customColors.tableHeaderBg',
                        borderLeft: '1px solid',
                        borderColor: 'divider'
                      }}
                    >
                      {t?.list?.columns?.actions ?? 'Actions'}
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
                        <Typography variant='body2' fontWeight={600} color='text.secondary' sx={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>
                          {row.reportNumber || '—'}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ py: 2, px: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                          <i className='ri-file-text-line' style={{ fontSize: 13, color: '#775DD0', opacity: 0.8 }} />
                          <Typography variant='body2' fontWeight={600}>
                            {row.title || row.typeName}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ py: 2, px: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                          <i className='ri-price-tag-3-line' style={{ fontSize: 13, opacity: 0.5 }} />
                          <Typography variant='body2' color='text.secondary'>
                            {row.typeName}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ py: 2, px: 2 }}>
                        <Chip
                          label={FORMAT_LABELS[row.format] ?? row.formatName}
                          size='small'
                          sx={{
                            bgcolor: `${FORMAT_COLORS[row.format] ?? '#888'}15`,
                            color: FORMAT_COLORS[row.format] ?? '#888',
                            fontWeight: 700,
                            fontSize: '0.7rem'
                          }}
                        />
                      </TableCell>
                      <TableCell sx={{ py: 2, px: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                          <i className='ri-building-line' style={{ fontSize: 13, opacity: 0.5 }} />
                          <Typography variant='body2' color='text.secondary'>
                            {row.departmentName ?? '—'}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ py: 2, px: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                          <i className='ri-calendar-line' style={{ fontSize: 13, opacity: 0.5 }} />
                          <Typography variant='body2' color='text.secondary'>
                            {new Date(row.createdAt).toLocaleDateString()}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ py: 2, px: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                          <i className='ri-user-line' style={{ fontSize: 13, opacity: 0.5 }} />
                          <Typography variant='body2' color='text.secondary'>
                            {row.createdByName}
                          </Typography>
                        </Box>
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
                        <PermissionGate permission={PERMISSIONS.REPORTS.EXPORT}>
                          <Tooltip title={t?.list?.actions?.download ?? 'Download'} arrow>
                            <IconButton
                              size='small'
                              sx={{ color: 'primary.main' }}
                              onClick={() => handleDownload(row)}
                              disabled={downloadingId === row.id}
                            >
                              {downloadingId === row.id ? (
                                <CircularProgress size={14} color='inherit' />
                              ) : (
                                <i className='ri-download-2-line' style={{ fontSize: 16 }} />
                              )}
                            </IconButton>
                          </Tooltip>
                        </PermissionGate>
                        <PermissionGate permission={PERMISSIONS.REPORTS.MANAGE}>
                          <Tooltip title={t?.list?.actions?.delete ?? 'Delete'} arrow>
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

export default ReportsListView
