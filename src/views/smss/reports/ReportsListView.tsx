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
import Card from '@mui/material/Card'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TablePagination from '@mui/material/TablePagination'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import CircularProgress from '@mui/material/CircularProgress'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Alert from '@mui/material/Alert'
import Snackbar from '@mui/material/Snackbar'

import type { Locale } from '@configs/i18n'
import { useLocale } from '@/app/[lang]/(modules)/risk-management/_context/LocaleContext'
import { getReports } from '@/services/reportService'
import { deleteReportAction } from '@/server/actions/reportActions'
import { toUiPage, toUrlPage, parsePage, parsePageSize, DEFAULT_PAGE_SIZE } from '@/lib/pagination'
import type { ReportListResponse, ReportListItemDTO } from '@/types/reports'
import { useReportsTranslations } from '@/hooks/useReportsTranslations'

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
        </Box>
      </Box>

      {/* Filters */}
      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px', p: 2 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField
            select
            size='small'
            label={t?.list?.typeFilter ?? 'Report Type'}
            value={filterType ?? ''}
            onChange={e => {
              setFilterType(e.target.value !== '' ? Number(e.target.value) : undefined)
              setPage(0)
            }}
            sx={{ minWidth: 180 }}
          >
            <MenuItem value=''>{t?.list?.allTypes ?? 'All Types'}</MenuItem>
            {typeOptions.map(o => (
              <MenuItem key={o.value} value={o.value}>
                {o.label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            size='small'
            label={t?.list?.fromDate ?? 'From Date'}
            type='date'
            value={filterFrom}
            onChange={e => {
              setFilterFrom(e.target.value)
              setPage(0)
            }}
            InputLabelProps={{ shrink: true }}
            sx={{ minWidth: 160 }}
          />
          <TextField
            size='small'
            label={t?.list?.toDate ?? 'To Date'}
            type='date'
            value={filterTo}
            onChange={e => {
              setFilterTo(e.target.value)
              setPage(0)
            }}
            InputLabelProps={{ shrink: true }}
            sx={{ minWidth: 160 }}
          />
          {(filterType !== undefined || filterFrom || filterTo) && (
            <Tooltip title={t?.list?.clearFilters ?? 'Clear filters'}>
              <IconButton
                size='small'
                onClick={() => {
                  setFilterType(undefined)
                  setFilterFrom('')
                  setFilterTo('')
                  setPage(0)
                }}
                sx={{ ml: 'auto' }}
              >
                <i className='ri-close-circle-line' style={{ fontSize: 20 }} />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </Card>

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
                  <TableRow sx={{ bgcolor: 'action.hover' }}>
                    <TableCell sx={{ fontWeight: 700 }}>{t?.list?.columns?.title ?? 'Title'}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{t?.list?.columns?.type ?? 'Type'}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{t?.list?.columns?.format ?? 'Format'}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{t?.list?.columns?.department ?? 'Department'}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{t?.list?.columns?.created ?? 'Created'}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{t?.list?.columns?.createdBy ?? 'Created By'}</TableCell>
                      <TableCell align='right' sx={{ fontWeight: 700, width: 80 }}>
                        {t?.list?.columns?.actions ?? 'Actions'}
                      </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data.map(row => (
                    <TableRow key={row.id} hover>
                      <TableCell>
                        <Typography variant='body2' fontWeight={600}>
                          {row.title || row.typeName}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant='body2' color='text.secondary'>
                          {row.typeName}
                        </Typography>
                      </TableCell>
                      <TableCell>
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
                      <TableCell>
                        <Typography variant='body2' color='text.secondary'>
                          {row.departmentName ?? '—'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant='body2' color='text.secondary'>
                          {new Date(row.createdAt).toLocaleDateString()}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant='body2' color='text.secondary'>
                          {row.createdByName}
                        </Typography>
                      </TableCell>
                      <TableCell align='right'>
                        <Tooltip title={t?.list?.actions?.delete ?? 'Delete'}>
                          <IconButton
                            size='small'
                            color='error'
                            onClick={() => handleDelete(row.id)}
                            disabled={deletingId === row.id}
                          >
                            {deletingId === row.id ? (
                              <CircularProgress size={16} />
                            ) : (
                              <i className='ri-delete-bin-line' style={{ fontSize: 18 }} />
                            )}
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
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
