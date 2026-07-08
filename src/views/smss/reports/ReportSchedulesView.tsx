'use client'

/**
 * Report Schedules — client container.
 *
 * Lists schedules with create/edit wizard, toggle, run-now, and delete.
 * Conditional validation: Daily → sendTime only; Weekly → dayOfWeek + sendTime; Monthly → dayOfMonth + sendTime.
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

import { getSchedules } from '@/services/reportService'
import { deleteScheduleAction, toggleScheduleAction, runScheduleNowAction } from '@/server/actions/reportActions'
import { toUiPage, toUrlPage, parsePage, parsePageSize, DEFAULT_PAGE_SIZE } from '@/lib/pagination'
import ExportButton from '@/components/shared/ExportButton'
import { scheduleExportColumns } from '@/utils/exportColumns'
import type { ReportScheduleListResponse, ReportSchedule } from '@/types/reports'
import { ScheduleStatus } from '@/types/reports'
import AddScheduleModal from './AddScheduleModal'
import { useReportsTranslations } from '@/hooks/useReportsTranslations'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

interface Props {
  initialData?: ReportScheduleListResponse
}

const STATUS_COLORS: Record<number, string> = {
  [ScheduleStatus.Active]: '#00E396',
  [ScheduleStatus.Paused]: '#FEB019',
  [ScheduleStatus.Completed]: '#008FFB',
  [ScheduleStatus.Failed]: '#FF4560'
}

const PERIOD_LABELS: Record<number, string> = {
  0: 'Once',
  1: 'Daily',
  2: 'Weekly',
  3: 'Monthly',
  4: 'Quarterly',
  5: 'Yearly'
}

const ReportSchedulesView = ({ initialData }: Props) => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const t = useReportsTranslations()

  const [data, setData] = useState<ReportSchedule[]>(initialData?.items ?? [])
  const [totalRows, setTotalRows] = useState(initialData?.totalCount ?? 0)
  const [loading, setLoading] = useState(false)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [runningId, setRunningId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [editSchedule, setEditSchedule] = useState<ReportSchedule | null>(null)

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const [page, setPage] = useState(() => toUiPage(parsePage(Object.fromEntries(searchParams))))
  const [pageSize, setPageSize] = useState(() => parsePageSize(Object.fromEntries(searchParams)))
  const [search, setSearch] = useState(() => searchParams.get('SearchTerm') || '')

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
      const res = await getSchedules({ Page: toUrlPage(page), PageSize: pageSize, SearchTerm: search || undefined })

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
  }, [page, pageSize, search])

  useEffect(() => {
    if (hasHydratedRef.current) return
    const params = new URLSearchParams()

    if (search) params.set('SearchTerm', search)
    if (page > 0) params.set('page', String(toUrlPage(page)))
    if (pageSize !== DEFAULT_PAGE_SIZE) params.set('pageSize', String(pageSize))
    router.replace(`?${params.toString()}`, { scroll: false })
  }, [search, page, pageSize])

  const handleToggle = async (id: string, currentStatus: number) => {
    setTogglingId(id)

    // Pass the desired target state: true = activate, false = pause
    const isActive = currentStatus !== ScheduleStatus.Active
    const result = await toggleScheduleAction(id, isActive)

    if (result.success) {
      // Always re-fetch to get the real status/statusName from the server
      await fetchData()
      showSnackbar(t?.schedules?.snackbar?.toggleSuccess ?? 'Schedule updated', 'success')
    } else {
      showSnackbar(result.error ?? t?.schedules?.snackbar?.toggleFailed ?? 'Failed to toggle schedule', 'error')
    }

    setTogglingId(null)
  }

  const handleRunNow = async (id: string) => {
    setRunningId(id)
    const result = await runScheduleNowAction(id)

    if (result.success) {
      showSnackbar(t?.schedules?.snackbar?.runSuccess ?? 'Schedule triggered successfully', 'success')
    } else {
      showSnackbar(result.error ?? t?.schedules?.snackbar?.runFailed ?? 'Failed to run schedule', 'error')
    }

    setRunningId(null)
  }

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    const result = await deleteScheduleAction(id)

    if (result.success) {
      showSnackbar(t?.schedules?.snackbar?.deleted ?? 'Schedule deleted', 'success')
      fetchData()
    } else {
      showSnackbar(result.error ?? t?.schedules?.snackbar?.deleteFailed ?? 'Failed to delete schedule', 'error')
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
              bgcolor: '#775DD015',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <i className='ri-calendar-schedule-line' style={{ fontSize: 18, color: '#775DD0' }} />
          </Box>
          <Box>
            <Typography variant='h5' fontWeight={700}>
              {t?.schedules?.title ?? 'Report Schedules'}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {totalRows} {t?.schedules?.subtitle ?? 'schedules'}
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
          <PermissionGate permission={PERMISSIONS.REPORTS.SCHEDULE}>
            <Button
              variant='contained'
              startIcon={<i className='ri-add-line' />}
              onClick={() => {
                setEditSchedule(null)
                setModalOpen(true)
              }}
              sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 40, px: 2.5 }}
            >
              {t?.schedules?.addButton ?? 'New Schedule'}
            </Button>
          </PermissionGate>
          <ExportButton
            fetcher={() => getSchedules({ Page: 1, PageSize: 10000 }).then(r => r.items)}
            columns={scheduleExportColumns}
            filename="Report_Schedules"
            sheetName="Schedules"
            title="Report Schedules"
            langValue={document.documentElement.lang}
            permission={PERMISSIONS.EXPORT.ANY}
          />
        </Box>
      </Box>

      {/* Search */}
      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px', p: 2 }}>
        <TextField
          size='small'
          placeholder={t?.schedules?.searchPlaceholder ?? 'Search schedules…'}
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
          sx={{ width: 320 }}
        />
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
            <i className='ri-calendar-schedule-line' style={{ fontSize: 48, opacity: 0.2 }} />
            <Typography variant='h6' color='text.secondary' sx={{ mt: 2 }}>
              {t?.schedules?.noItems ?? 'No schedules found'}
            </Typography>
          </Box>
        ) : (
          <>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: 'action.hover' }}>
                    <TableCell sx={{ fontWeight: 700 }}>{t?.schedules?.columns?.name ?? 'Name'}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{t?.schedules?.columns?.period ?? 'Period'}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{t?.schedules?.columns?.sendTime ?? 'Send Time'}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{t?.schedules?.columns?.nextRun ?? 'Next Run'}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{t?.schedules?.columns?.status ?? 'Status'}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{t?.schedules?.columns?.active ?? 'Active'}</TableCell>
                    <TableCell align='right' sx={{ fontWeight: 700 }}>
                      {t?.schedules?.columns?.actions ?? 'Actions'}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data.map(row => (
                    <TableRow key={row.id} hover>
                      <TableCell>
                        <Typography variant='body2' fontWeight={600}>
                          {row.name}
                        </Typography>
                        <Typography variant='caption' color='text.secondary'>
                          {row.typeName}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip label={PERIOD_LABELS[row.period] ?? row.periodName} size='small' variant='outlined' />
                      </TableCell>
                      <TableCell>
                        <Typography variant='body2'>{row.sendTime?.substring(0, 5) ?? '—'}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant='body2' color='text.secondary'>
                          {row.nextSendAt ? new Date(row.nextSendAt).toLocaleDateString() : '—'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={row.statusName}
                          size='small'
                          sx={{
                            bgcolor: `${STATUS_COLORS[row.status] ?? '#888'}15`,
                            color: STATUS_COLORS[row.status] ?? '#888',
                            fontWeight: 700
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <PermissionGate permission={PERMISSIONS.REPORTS.SCHEDULE}>
                          <Switch
                            checked={row.status === ScheduleStatus.Active}
                            onChange={() => handleToggle(row.id, row.status)}
                            disabled={togglingId === row.id}
                            size='small'
                            color='success'
                          />
                        </PermissionGate>
                      </TableCell>
                      <TableCell align='right'>
                        <PermissionGate permission={PERMISSIONS.REPORTS.SCHEDULE}>
                          <Tooltip title={t?.schedules?.actions?.runNow ?? 'Run Now'}>
                            <IconButton size='small' onClick={() => handleRunNow(row.id)} disabled={runningId === row.id}>
                              {runningId === row.id ? (
                                <CircularProgress size={16} />
                              ) : (
                                <i className='ri-play-line' style={{ fontSize: 18 }} />
                              )}
                            </IconButton>
                          </Tooltip>
                        </PermissionGate>
                        <PermissionGate permission={PERMISSIONS.REPORTS.SCHEDULE}>
                          <Tooltip title={t?.schedules?.actions?.edit ?? 'Edit'}>
                            <IconButton
                              size='small'
                              onClick={() => {
                                setEditSchedule(row)
                                setModalOpen(true)
                              }}
                            >
                              <i className='ri-edit-line' style={{ fontSize: 18 }} />
                            </IconButton>
                          </Tooltip>
                        </PermissionGate>
                        <PermissionGate permission={PERMISSIONS.REPORTS.SCHEDULE}>
                          <Tooltip title={t?.schedules?.actions?.delete ?? 'Delete'}>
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
                        </PermissionGate>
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

      <AddScheduleModal
        open={modalOpen}
        schedule={editSchedule}
        onClose={() => setModalOpen(false)}
        onSuccess={() => {
          setModalOpen(false)
          fetchData()
          showSnackbar(
            editSchedule
              ? (t?.schedules?.snackbar?.updated ?? 'Schedule updated')
              : (t?.schedules?.snackbar?.created ?? 'Schedule created'),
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

export default ReportSchedulesView
