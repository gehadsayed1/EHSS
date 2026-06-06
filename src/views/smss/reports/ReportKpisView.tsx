'use client'

/**
 * Report KPIs — client container.
 *
 * Lists KPIs with create/edit modal, toggle, and delete.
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
import CircularProgress from '@mui/material/CircularProgress'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Switch from '@mui/material/Switch'
import Alert from '@mui/material/Alert'
import Snackbar from '@mui/material/Snackbar'
import { getKpis } from '@/services/reportService'
import { deleteKpiAction, toggleKpiAction } from '@/server/actions/reportActions'
import { toUiPage, toUrlPage, parsePage, parsePageSize, DEFAULT_PAGE_SIZE } from '@/lib/pagination'
import type { KPIListResponse, KPI } from '@/types/reports'
import AddKpiModal from './AddKpiModal'
import { useReportsTranslations } from '@/hooks/useReportsTranslations'
import MenuItem from '@mui/material/MenuItem'
interface Props {
  initialData?: KPIListResponse
}

const ReportKpisView = ({ initialData }: Props) => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const t = useReportsTranslations()

  const [data, setData] = useState<KPI[]>(initialData?.items ?? [])
  const [totalRows, setTotalRows] = useState(initialData?.totalCount ?? 0)
  const [loading, setLoading] = useState(false)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [editKpi, setEditKpi] = useState<KPI | null>(null)
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const [page, setPage] = useState(() => toUiPage(parsePage(Object.fromEntries(searchParams))))
  const [pageSize, setPageSize] = useState(() => parsePageSize(Object.fromEntries(searchParams)))
  const [search, setSearch] = useState(() => searchParams.get('SearchTerm') || '')
  const [categoryFilter, setCategoryFilter] = useState<number | ''>(() => {
    const c = searchParams.get('category')
    return c !== null ? Number(c) : ''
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
      const res = await getKpis({
        Page: toUrlPage(page),
        PageSize: pageSize,
        SearchTerm: search || undefined,
        category: categoryFilter !== '' ? categoryFilter : undefined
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
  }, [page, pageSize, search, categoryFilter])

  useEffect(() => {
    if (hasHydratedRef.current) return
    const params = new URLSearchParams()
    if (search) params.set('SearchTerm', search)
    if (categoryFilter !== '') params.set('category', String(categoryFilter))
    if (page > 0) params.set('page', String(toUrlPage(page)))
    if (pageSize !== DEFAULT_PAGE_SIZE) params.set('pageSize', String(pageSize))
    router.replace(`?${params.toString()}`, { scroll: false })
  }, [search, page, pageSize, categoryFilter])

  const handleToggle = async (id: string, currentIsActive: boolean) => {
    setTogglingId(id)
    setData(prev => prev.map(kpi => (kpi.id === id ? { ...kpi, isActive: !kpi.isActive } : kpi)))
    const result = await toggleKpiAction(id, !currentIsActive)
    if (!result.success) {
      setData(prev => prev.map(kpi => (kpi.id === id ? { ...kpi, isActive: currentIsActive } : kpi)))
      showSnackbar(result.error ?? t?.kpis?.snackbar?.toggleFailed ?? 'Failed to toggle KPI', 'error')
    } else {
      showSnackbar(t?.kpis?.snackbar?.toggleSuccess ?? 'KPI updated', 'success')
    }
    setTogglingId(null)
  }

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    const result = await deleteKpiAction(id)
    if (result.success) {
      showSnackbar(t?.kpis?.snackbar?.deleted ?? 'KPI deleted', 'success')
      fetchData()
    } else {
      showSnackbar(result.error ?? t?.kpis?.snackbar?.deleteFailed ?? 'Failed to delete KPI', 'error')
    }
    setDeletingId(null)
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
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
              bgcolor: '#FEB01915',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <i className='ri-bar-chart-line' style={{ fontSize: 18, color: '#FEB019' }} />
          </Box>
          <Box>
            <Typography variant='h5' fontWeight={700}>
              {t?.kpis?.title ?? 'KPI Management'}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {totalRows} {t?.kpis?.subtitle ?? 'KPIs'}
            </Typography>
          </Box>
        </Box>
        <Button
          variant='contained'
          startIcon={<i className='ri-add-line' />}
          onClick={() => {
            setEditKpi(null)
            setModalOpen(true)
          }}
          sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 40, px: 2.5 }}
        >
          {t?.kpis?.addButton ?? 'New KPI'}
        </Button>
      </Box>

      {/* Search + Category Filter */}
      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px', p: 2 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField
            size='small'
            placeholder={t?.kpis?.searchPlaceholder ?? 'Search KPIs…'}
            value={search}
            onChange={e => {
              setSearch(e.target.value)
              setPage(0)
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position='start'>
                  <i className='ri-search-line' style={{ fontSize: 18, opacity: 0.5 }} />
                </InputAdornment>
              )
            }}
            sx={{ width: 280 }}
          />
          <TextField
            select
            size='small'
            label={t?.kpis?.columns?.category ?? 'Category'}
            value={categoryFilter}
            onChange={e => {
              setCategoryFilter(e.target.value === '' ? '' : Number(e.target.value))
              setPage(0)
            }}
            sx={{ width: 200 }}
          >
            <MenuItem value=''>{t?.common?.allDepartments ?? 'All Categories'}</MenuItem>
            <MenuItem value={0}>{t?.enums?.kpiCategory?.['0'] ?? 'Safety'}</MenuItem>
            <MenuItem value={1}>{t?.enums?.kpiCategory?.['1'] ?? 'Health'}</MenuItem>
            <MenuItem value={2}>{t?.enums?.kpiCategory?.['2'] ?? 'Environment'}</MenuItem>
            <MenuItem value={3}>{t?.enums?.kpiCategory?.['3'] ?? 'Quality'}</MenuItem>
            <MenuItem value={4}>{t?.enums?.kpiCategory?.['4'] ?? 'Training'}</MenuItem>
            <MenuItem value={5}>{t?.enums?.kpiCategory?.['5'] ?? 'Compliance'}</MenuItem>
          </TextField>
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
            <i className='ri-bar-chart-line' style={{ fontSize: 48, opacity: 0.2 }} />
            <Typography variant='h6' color='text.secondary' sx={{ mt: 2 }}>
              {t?.kpis?.noItems ?? 'No KPIs found'}
            </Typography>
          </Box>
        ) : (
          <>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: 'action.hover' }}>
                    <TableCell sx={{ fontWeight: 700 }}>{t?.kpis?.columns?.code ?? 'Code'}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{t?.kpis?.columns?.name ?? 'Name'}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{t?.kpis?.columns?.category ?? 'Category'}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{t?.kpis?.columns?.target ?? 'Target'}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{t?.kpis?.columns?.unit ?? 'Unit'}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{t?.kpis?.columns?.active ?? 'Active'}</TableCell>
                    <TableCell align='right' sx={{ fontWeight: 700 }}>
                      {t?.kpis?.columns?.actions ?? 'Actions'}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data.map(row => (
                    <TableRow key={row.id} hover>
                      <TableCell>
                        <Chip
                          label={row.code}
                          size='small'
                          variant='outlined'
                          sx={{ fontFamily: 'monospace', fontSize: '0.7rem' }}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant='body2' fontWeight={600}>
                          {row.name}
                        </Typography>
                        {row.description && (
                          <Typography
                            variant='caption'
                            color='text.secondary'
                            sx={{
                              display: 'block',
                              maxWidth: 200,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap'
                            }}
                          >
                            {row.description}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={row.categoryName}
                          size='small'
                          sx={{ bgcolor: '#FEB01915', color: '#FEB019', fontWeight: 600 }}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant='body2'>{row.targetValue}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant='body2' color='text.secondary'>
                          {row.unit}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Switch
                          checked={row.isActive}
                          onChange={() => handleToggle(row.id, row.isActive)}
                          disabled={togglingId === row.id}
                          size='small'
                          color='success'
                        />
                      </TableCell>
                      <TableCell align='right'>
                        <Tooltip title={t?.common?.edit ?? 'Edit'}>
                          <IconButton
                            size='small'
                            onClick={() => {
                              setEditKpi(row)
                              setModalOpen(true)
                            }}
                          >
                            <i className='ri-edit-line' style={{ fontSize: 18 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title={t?.common?.delete ?? 'Delete'}>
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

      <AddKpiModal
        open={modalOpen}
        kpi={editKpi}
        onClose={() => setModalOpen(false)}
        onSuccess={() => {
          setModalOpen(false)
          fetchData()
          showSnackbar(
            editKpi ? (t?.kpis?.snackbar?.updated ?? 'KPI updated') : (t?.kpis?.snackbar?.created ?? 'KPI created'),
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

export default ReportKpisView
