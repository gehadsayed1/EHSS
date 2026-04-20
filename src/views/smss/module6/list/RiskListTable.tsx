'use client'

import { useEffect, useState } from 'react'
import { useParams, useSearchParams, useRouter } from 'next/navigation'
import {
  Box,
  Typography,
  Button,
  TextField,
  MenuItem,
  IconButton,
  Tooltip,
  CircularProgress,
  TablePagination,
  InputAdornment,
  Card,
  CardContent,
  Divider,
  Chip,
  Avatar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
  Snackbar,
  FormControl,
  InputLabel,
  Select,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions
} from '@mui/material'
import AddRiskModal from './AddRiskModal'
import { getDepartments } from '@/services/departmentService'
import { getUsers } from '@/services/usersService'
import { getRisks, deleteRisk, getRiskById, updateRisk } from '@/services/riskService'
import type { RiskDataType, RiskParams, RiskResponse } from '@/services/riskService'
import { RiskStatus } from '@/types/risk/enums'
import { getRiskLifecycleStatus } from '@/utils/riskLifecycle'
import { getLocalizedUrl } from '@/utils/i18n'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import type { Locale } from '@configs/i18n'

// ─── Empty state ──────────────────────────────────────────────────────────────

const EmptyState = ({
  hasFilters,
  onCreateClick,
  t
}: {
  hasFilters: boolean
  onCreateClick: () => void
  t: ReturnType<typeof useRiskTranslations>
}) => (
  <Card
    elevation={0}
    sx={{ border: '2px dashed', borderColor: 'divider', borderRadius: 2, textAlign: 'center', py: 8, px: 3 }}
  >
    <Box
      sx={{
        width: 64,
        height: 64,
        borderRadius: '50%',
        bgcolor: 'action.hover',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        mb: 2
      }}
    >
      <i className='ri-file-search-line' style={{ fontSize: 32, opacity: 0.4 }} />
    </Box>
    <Typography variant='h6' fontWeight={600} color='text.secondary' sx={{ mb: 1 }}>
      {hasFilters ? t?.common?.noResults : t?.table?.noRisks}
    </Typography>
    <Typography variant='body2' color='text.disabled' sx={{ mb: 3, maxWidth: 340, mx: 'auto' }}>
      {hasFilters ? t?.common?.noResultsHint : t?.table?.noRisksHint}
    </Typography>
    {!hasFilters && (
      <Button variant='contained' startIcon={<i className='ri-add-line' />} onClick={onCreateClick}>
        {t?.table?.addNew}
      </Button>
    )}
  </Card>
)

const LoadingState = () => (
  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 10 }}>
    <CircularProgress size={36} />
  </Box>
)

// ─── Component ────────────────────────────────────────────────────────────────

const RiskListTable = () => {
  const { lang: locale } = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()
  const t = useRiskTranslations()

  // ── State ──
  const [addRiskOpen, setAddRiskOpen] = useState(false)
  const [selectedRisk, setSelectedRisk] = useState<RiskDataType | null>(null)
  const [data, setData] = useState<RiskDataType[]>([])
  const [totalRows, setTotalRows] = useState(0)
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [globalFilter, setGlobalFilter] = useState('')
  const [filters, setFilters] = useState({ status: '', departmentId: '' })
  const [departments, setDepartments] = useState<{ id: string; name: string }[]>([])
  const [users, setUsers] = useState<{ id: string; name: string }[]>([])
  const [statuses] = useState([
    { status: RiskStatus.Open, statusName: t?.enums?.riskStatus?.['0'] ?? 'Open' },
    { status: RiskStatus.InProgress, statusName: t?.enums?.riskStatus?.['1'] ?? 'In Progress' },
    { status: RiskStatus.Monitored, statusName: t?.enums?.riskStatus?.['2'] ?? 'Monitored' },
    { status: RiskStatus.Closed, statusName: t?.enums?.riskStatus?.['3'] ?? 'Closed' }
  ])
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; risk: RiskDataType | null; deleting: boolean }>({
    open: false,
    risk: null,
    deleting: false
  })

  const showSnackbar = (message: string, severity: 'success' | 'error') =>
    setSnackbar({ open: true, message, severity })

  const [editLoadingId, setEditLoadingId] = useState<string | null>(null)
  const [statusUpdatingId, setStatusUpdatingId] = useState<string | null>(null)

  const handleStatusChange = async (risk: RiskDataType, newStatus: number) => {
    setStatusUpdatingId(risk.id)
    const statusMeta: Record<number, { statusName: string; statusColor: string }> = {
      0: { statusName: t?.enums?.riskStatus?.['0'] ?? 'Open', statusColor: '🟢' },
      1: { statusName: t?.enums?.riskStatus?.['1'] ?? 'In Progress', statusColor: '🔵' },
      2: { statusName: t?.enums?.riskStatus?.['2'] ?? 'Monitored', statusColor: '🟡' },
      3: { statusName: t?.enums?.riskStatus?.['3'] ?? 'Closed', statusColor: '⚫' }
    }
    try {
      await updateRisk(risk.id, {
        ...risk,
        status: newStatus,
        assessments: undefined,
        controlMeasures: undefined,
        reviews: undefined
      } as any)
      setData(prev => prev.map(r => (r.id === risk.id ? { ...r, status: newStatus, ...statusMeta[newStatus] } : r)))
      showSnackbar(t?.table?.snackbar?.statusUpdated ?? 'Status updated', 'success')
    } catch {
      showSnackbar(t?.table?.snackbar?.statusUpdateFailed ?? 'Failed to update status', 'error')
    } finally {
      setStatusUpdatingId(null)
    }
  }

  const handleEditClick = async (risk: RiskDataType) => {
    setEditLoadingId(risk.id)
    try {
      const full = await getRiskById(risk.id)
      setSelectedRisk(full)
      setAddRiskOpen(true)
    } catch {
      showSnackbar(t?.table?.snackbar?.loadFailed ?? '...', 'error')
    } finally {
      setEditLoadingId(null)
    }
  }

  const handleDeleteClick = (risk: RiskDataType) => {
    setDeleteDialog({ open: true, risk, deleting: false })
  }

  const handleDeleteConfirm = async () => {
    if (!deleteDialog.risk) return
    setDeleteDialog(d => ({ ...d, deleting: true }))
    try {
      await deleteRisk(deleteDialog.risk.id)
      showSnackbar(t?.table?.delete?.success ?? '...', 'success')
      fetchRisks()
    } catch {
      showSnackbar(t?.table?.delete?.failed ?? '...', 'error')
    } finally {
      setDeleteDialog({ open: false, risk: null, deleting: false })
    }
  }

  // ── Lookups ──
  useEffect(() => {
    getDepartments()
      .then(d => setDepartments(d || []))
      .catch(() => {})
    getUsers()
      .then(u =>
        setUsers(
          (u || []).map((user: any) => ({ id: user.id, name: user.fullName || user.userName || user.email || '' }))
        )
      )
      .catch(() => {})
  }, [])

  // ── Init from URL ──
  useEffect(() => {
    setFilters({
      status: searchParams.get('status') || '',
      departmentId: searchParams.get('departmentId') || ''
    })
    setGlobalFilter(searchParams.get('SearchTerm') || '')
  }, [])

  // ── Fetch ──
  const fetchRisks = async () => {
    setLoading(true)
    const statusMap: Record<string, string> = { '0': 'open', '1': 'inprogress', '2': 'monitored', '3': 'closed' }
    try {
      const params: RiskParams = {
        Page: page + 1,
        PageSize: pageSize,
        SearchTerm: globalFilter || undefined,
        ...(filters.status !== '' && { status: statusMap[filters.status] || filters.status }),
        ...(filters.departmentId !== '' && { departmentId: filters.departmentId })
      }
      const response: RiskResponse = await getRisks(params)
      setData(response.items || [])
      setTotalRows(response.totalCount || 0)
    } catch {
      setData([])
      setTotalRows(0)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRisks()
  }, [page, pageSize, filters, globalFilter])

  const hasFilters = !!globalFilter || !!filters.status || !!filters.departmentId
  const navigateTo = (id: string) => router.push(getLocalizedUrl(`/apps/risk/${id}`, locale as Locale))

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* ── Page Header ── */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant='h5' fontWeight={700}>
            {t?.table?.title}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.25 }}>
            {t?.table?.filters}
          </Typography>
        </Box>
        <Button
          variant='contained'
          startIcon={<i className='ri-add-line' />}
          onClick={() => {
            setSelectedRisk(null)
            setAddRiskOpen(true)
          }}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          {t?.table?.addNew}
        </Button>
      </Box>

      {/* ── Filter Card ── */}
      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
        <CardContent sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap', py: '14px !important' }}>
          <TextField
            size='small'
            placeholder={t?.table?.search}
            value={globalFilter}
            onChange={e => {
              setGlobalFilter(e.target.value)
              setPage(0)
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position='start'>
                  <i className='ri-search-line' style={{ fontSize: 16, opacity: 0.5 }} />
                </InputAdornment>
              )
            }}
            sx={{ flex: 1, minWidth: 220 }}
          />

          <FormControl size='small' sx={{ minWidth: 155 }}>
            <InputLabel>{t?.table?.columns?.status}</InputLabel>
            <Select
              label={t?.table?.columns?.status}
              value={filters.status}
              onChange={e => {
                setFilters(p => ({ ...p, status: e.target.value }))
                setPage(0)
              }}
            >
              <MenuItem value=''>{t?.table?.filter?.allStatuses}</MenuItem>
              {statuses.map(s => (
                <MenuItem key={s.status} value={s.status.toString()}>
                  {s.statusName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size='small' sx={{ minWidth: 165 }}>
            <InputLabel>{t?.table?.columns?.department}</InputLabel>
            <Select
              label={t?.table?.columns?.department}
              value={filters.departmentId}
              onChange={e => {
                setFilters(p => ({ ...p, departmentId: e.target.value }))
                setPage(0)
              }}
            >
              <MenuItem value=''>{t?.table?.filter?.allDepartments}</MenuItem>
              {departments.map(d => (
                <MenuItem key={d.id} value={d.id}>
                  {d.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Tooltip title={t?.common?.refresh}>
            <IconButton onClick={fetchRisks} size='small' sx={{ color: 'text.secondary' }}>
              <i className='ri-refresh-line' />
            </IconButton>
          </Tooltip>

          {!loading && (
            <>
              <Divider orientation='vertical' flexItem sx={{ display: { xs: 'none', sm: 'block' } }} />
              <Typography variant='caption' color='text.disabled' sx={{ whiteSpace: 'nowrap' }}>
                {totalRows} {totalRows !== 1 ? t?.common?.resultsPlural : t?.common?.results}
              </Typography>
            </>
          )}
        </CardContent>
      </Card>

      {/* ── Table / Empty / Loading ── */}
      {loading ? (
        <LoadingState />
      ) : data.length === 0 ? (
        <EmptyState
          hasFilters={hasFilters}
          t={t}
          onCreateClick={() => {
            setSelectedRisk(null)
            setAddRiskOpen(true)
          }}
        />
      ) : (
        <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
          <TableContainer component={Paper} elevation={0}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
                  {[
                    { key: 'risk', label: t?.table?.columns?.risk },
                    { key: 'scope', label: t?.table?.columns?.scope },
                    { key: 'hazard', label: t?.table?.columns?.hazard },
                    { key: 'owner', label: t?.table?.columns?.owner },
                    { key: 'status', label: t?.table?.columns?.status },
                    { key: 'created', label: t?.table?.columns?.created }
                  ].map(col => (
                    <TableCell
                      key={col.key}
                      sx={{
                        fontWeight: 600,
                        fontSize: '0.8rem',
                        textTransform: 'uppercase',
                        letterSpacing: 0.5,
                        py: 1.75
                      }}
                    >
                      {col.label}
                    </TableCell>
                  ))}
                  <TableCell
                    align='center'
                    sx={{
                      fontWeight: 600,
                      fontSize: '0.8rem',
                      textTransform: 'uppercase',
                      letterSpacing: 0.5,
                      py: 1.75,
                      width: 100
                    }}
                  >
                    {t?.table?.columns?.action}
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {data.map(risk => {
                  const lifecycle = getRiskLifecycleStatus(risk)
                  return (
                    <TableRow
                      key={risk.id}
                      hover
                      onClick={() => navigateTo(risk.id)}
                      sx={{ cursor: 'pointer', '&:last-child td': { border: 0 }, transition: 'background-color 0.15s' }}
                    >
                      {/* Risk number + title */}
                      <TableCell sx={{ py: 2, maxWidth: 300 }}>
                        <Typography
                          variant='caption'
                          color='primary.main'
                          fontWeight={700}
                          sx={{ fontFamily: 'monospace', display: 'block', mb: 0.25 }}
                        >
                          {risk.riskNumber}
                        </Typography>
                        <Typography variant='body2' fontWeight={600} noWrap>
                          {risk.title}
                        </Typography>
                        {risk.titleAr && (
                          <Typography variant='caption' color='text.secondary' dir='rtl' display='block' noWrap>
                            {risk.titleAr}
                          </Typography>
                        )}
                      </TableCell>

                      {/* Scope: location + department */}
                      <TableCell sx={{ py: 2, minWidth: 160 }}>
                        {risk.locationName && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.5 }}>
                            <i className='ri-map-pin-line' style={{ fontSize: 13, opacity: 0.5 }} />
                            <Typography variant='body2' color='text.secondary' noWrap>
                              {risk.locationName}
                            </Typography>
                          </Box>
                        )}
                        {risk.departmentName && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                            <i className='ri-building-line' style={{ fontSize: 13, opacity: 0.5 }} />
                            <Typography variant='body2' color='text.secondary' noWrap>
                              {risk.departmentName}
                            </Typography>
                          </Box>
                        )}
                        {!risk.locationName && !risk.departmentName && (
                          <Typography variant='body2' color='text.disabled'>
                            —
                          </Typography>
                        )}
                      </TableCell>

                      {/* Hazard icon */}
                      <TableCell sx={{ py: 2 }}>
                        {risk.hazardIconUrl ? (
                          <Avatar src={risk.hazardIconUrl} alt={risk.hazardIcon} sx={{ width: 32, height: 32 }} />
                        ) : risk.hazardIcon ? (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                            <Avatar
                              sx={{
                                width: 28,
                                height: 28,
                                bgcolor: 'warning.lighter',
                                color: 'warning.main',
                                fontSize: '0.75rem',
                                fontWeight: 700
                              }}
                            >
                              {risk.hazardIcon.charAt(0)}
                            </Avatar>
                            <Typography variant='caption' color='text.secondary' noWrap>
                              {risk.hazardIcon}
                            </Typography>
                          </Box>
                        ) : (
                          <Typography variant='body2' color='text.disabled'>
                            —
                          </Typography>
                        )}
                      </TableCell>

                      {/* Risk owner — show department if departmentally owned, else user */}
                      <TableCell sx={{ py: 2 }}>
                        {risk.responsibleDepartmentName ? (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                            <i className='ri-building-line' style={{ fontSize: 13, opacity: 0.5 }} />
                            <Typography variant='body2' noWrap>
                              {risk.responsibleDepartmentName}
                            </Typography>
                          </Box>
                        ) : (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                            <i className='ri-user-line' style={{ fontSize: 13, opacity: 0.5 }} />
                            <Typography variant='body2' noWrap>
                              {risk.riskOwnerName || '—'}
                            </Typography>
                          </Box>
                        )}
                      </TableCell>

                      {/* Status */}
                      <TableCell sx={{ py: 2 }} onClick={e => e.stopPropagation()}>
                        <Select
                          size='small'
                          value={lifecycle.status}
                          disabled={statusUpdatingId === risk.id}
                          onChange={e => handleStatusChange(risk, Number(e.target.value))}
                          renderValue={val => (
                            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
                              {statusUpdatingId === risk.id ? (
                                <CircularProgress size={12} />
                              ) : (
                                <span style={{ fontSize: 12, lineHeight: 1 }}>{lifecycle.statusColor}</span>
                              )}
                              <Typography variant='caption' fontWeight={600} sx={{ whiteSpace: 'nowrap' }}>
                                {lifecycle.statusName}
                              </Typography>
                            </Box>
                          )}
                          sx={{
                            borderRadius: '100px',
                            bgcolor: 'action.selected',
                            border: '1px solid',
                            borderColor: 'divider',
                            '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
                            '& .MuiSelect-select': { py: 0.5, px: 1.25 },
                            fontSize: '0.75rem',
                            minWidth: 120
                          }}
                        >
                          {statuses.map(s => (
                            <MenuItem key={s.status} value={s.status}>
                              <Typography variant='caption' fontWeight={600}>
                                {s.statusName}
                              </Typography>
                            </MenuItem>
                          ))}
                        </Select>
                      </TableCell>

                      {/* Created */}
                      <TableCell sx={{ py: 2 }}>
                        <Typography variant='body2'>{new Date(risk.createdAt).toLocaleDateString()}</Typography>
                        <Typography variant='caption' color='text.disabled' display='block'>
                          {risk.createdByName}
                        </Typography>
                      </TableCell>

                      {/* Actions */}
                      <TableCell align='center' sx={{ py: 2 }} onClick={e => e.stopPropagation()}>
                        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                          <Tooltip title={t?.table?.actions?.view} arrow>
                            <IconButton size='small' onClick={() => navigateTo(risk.id)} sx={{ color: 'primary.main' }}>
                              <i className='ri-eye-line' style={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title={t?.table?.actions?.edit} arrow>
                            <IconButton
                              size='small'
                              onClick={() => handleEditClick(risk)}
                              disabled={editLoadingId === risk.id}
                              sx={{ color: 'warning.main' }}
                            >
                              {editLoadingId === risk.id ? (
                                <CircularProgress size={14} color='inherit' />
                              ) : (
                                <i className='ri-edit-line' style={{ fontSize: 16 }} />
                              )}
                            </IconButton>
                          </Tooltip>
                          <Tooltip title={t?.table?.actions?.delete} arrow>
                            <IconButton
                              size='small'
                              onClick={() => handleDeleteClick(risk)}
                              sx={{ color: 'error.main' }}
                            >
                              <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  )
                })}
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
            rowsPerPageOptions={[5, 10, 25, 50]}
            sx={{ borderTop: 0 }}
          />
        </Card>
      )}

      {/* ── Add / Edit Modal (unchanged) ── */}
      <AddRiskModal
        open={addRiskOpen}
        handleClose={() => {
          setAddRiskOpen(false)
          setSelectedRisk(null)
        }}
        riskData={selectedRisk}
        departments={departments}
        users={users}
        statuses={statuses.map(s => ({ ...s, status: s.status.toString() }))}
        onSuccess={() => {
          fetchRisks()
          showSnackbar(
            selectedRisk ? (t?.table?.snackbar?.updated ?? '...') : (t?.table?.snackbar?.created ?? '...'),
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
        <Alert
          severity={snackbar.severity}
          variant='filled'
          onClose={() => setSnackbar(s => ({ ...s, open: false }))}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* ── Delete Confirmation Dialog ── */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => !deleteDialog.deleting && setDeleteDialog({ open: false, risk: null, deleting: false })}
        maxWidth='xs'
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>{t?.table?.delete?.title}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {t?.table?.delete?.message
              ?.replace('{riskNumber}', deleteDialog.risk?.riskNumber ?? '')
              ?.replace('{title}', deleteDialog.risk?.title ?? '')}
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button
            variant='outlined'
            color='secondary'
            onClick={() => setDeleteDialog({ open: false, risk: null, deleting: false })}
            disabled={deleteDialog.deleting}
          >
            {t?.common?.cancel}
          </Button>
          <Button
            variant='contained'
            color='error'
            onClick={handleDeleteConfirm}
            disabled={deleteDialog.deleting}
            startIcon={
              deleteDialog.deleting ? (
                <CircularProgress size={14} color='inherit' />
              ) : (
                <i className='ri-delete-bin-line' />
              )
            }
          >
            {deleteDialog.deleting ? t?.common?.deleting : t?.common?.delete}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default RiskListTable
