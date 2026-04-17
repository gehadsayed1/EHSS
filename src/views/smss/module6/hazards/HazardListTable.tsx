'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tooltip,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  TablePagination,
  CircularProgress,
  Alert,
  Snackbar,
  Card,
  CardContent,
  InputAdornment,
  Chip,
  Divider
} from '@mui/material'
import { getHazardsPaged, deleteHazard } from '@/services/hazardService'
import type { HazardListItem } from '@/services/hazardService'
import HazardModal from './HazardModal'
import JSADeleteConfirmDialog from '@/views/smss/module6/jsa/components/JSADeleteConfirmDialog'

// ─── Helpers ──────────────────────────────────────────────────────────────────

const getStatusColor = (status?: number): 'default' | 'success' | 'warning' | 'error' => {
  if (status === 0) return 'success'
  if (status === 1) return 'warning'
  if (status === 2) return 'warning'
  if (status === 3) return 'error'
  return 'default'
}

const getStatusLabel = (statusName?: string, status?: number): string => {
  if (statusName) return statusName
  const map: Record<number, string> = { 0: 'Open', 1: 'In Progress', 2: 'Monitored', 3: 'Closed' }
  return map[status ?? -1] ?? 'Unknown'
}

const STATUS_OPTIONS = [
  { value: '' as const, label: 'All Statuses' },
  { value: 0 as const, label: 'Open' },
  { value: 1 as const, label: 'In Progress' },
  { value: 2 as const, label: 'Monitored' },
  { value: 3 as const, label: 'Closed' }
]

const SOURCE_OPTIONS = [
  { value: '', label: 'All Sources' },
  { value: 'Incident', label: 'Incident' },
  { value: 'Observation', label: 'Observation' },
  { value: 'Inspection', label: 'Inspection' }
]

// ─── Empty state ──────────────────────────────────────────────────────────────

const EmptyState = ({ hasFilters, onCreateClick }: { hasFilters: boolean; onCreateClick: () => void }) => (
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
      <i className='ri-alert-line' style={{ fontSize: 32, opacity: 0.4 }} />
    </Box>
    <Typography variant='h6' fontWeight={600} color='text.secondary' sx={{ mb: 1 }}>
      {hasFilters ? 'No Results Found' : 'No Hazards Identified'}
    </Typography>
    <Typography variant='body2' color='text.disabled' sx={{ mb: 3, maxWidth: 340, mx: 'auto' }}>
      {hasFilters
        ? "Try adjusting your search or filter to find what you're looking for."
        : 'Start by identifying your first workplace hazard to build your safety register.'}
    </Typography>
    {!hasFilters && (
      <Button variant='contained' startIcon={<i className='ri-add-line' />} onClick={onCreateClick}>
        Identify Hazard
      </Button>
    )}
  </Card>
)

const LoadingState = () => (
  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 10 }}>
    <CircularProgress size={36} />
  </Box>
)

// ─── Main component ───────────────────────────────────────────────────────────

const HazardListTable = () => {
  const router = useRouter()
  const { lang: locale } = useParams()

  const [items, setItems] = useState<HazardListItem[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<number | ''>('')
  const [sourceFilter, setSourceFilter] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<HazardListItem | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<HazardListItem | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getHazardsPaged({
        Page: page + 1,
        PageSize: pageSize,
        SearchTerm: search || undefined,
        status: statusFilter !== '' ? statusFilter : undefined,
        source: sourceFilter || undefined
      })
      setItems(res.items ?? [])
      setTotalCount(res.totalCount ?? 0)
    } catch {
      setSnackbar({ open: true, message: 'Failed to load hazards.', severity: 'error' })
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, search, statusFilter, sourceFilter])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteHazard(deleteTarget.id)
      setSnackbar({ open: true, message: 'Hazard deleted successfully.', severity: 'success' })
      setDeleteTarget(null)
      fetchData()
    } catch {
      setSnackbar({ open: true, message: 'Failed to delete hazard.', severity: 'error' })
    } finally {
      setDeleting(false)
    }
  }

  const hasFilters = statusFilter !== '' || !!sourceFilter || !!search
  const navigateTo = (id: string) => router.push(`/${locale}/risk-management/hazard-identification/${id}/overview`)

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* ── Page Header ── */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant='h5' fontWeight={700}>
            Hazard Identification
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.25 }}>
            Identify, track, and manage workplace hazards across your organization
          </Typography>
        </Box>
        <Button
          variant='contained'
          startIcon={<i className='ri-add-line' />}
          onClick={() => {
            setEditTarget(null)
            setModalOpen(true)
          }}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          Identify Hazard
        </Button>
      </Box>

      {/* ── Filter Card ── */}
      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
        <CardContent sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap', py: '14px !important' }}>
          <TextField
            size='small'
            placeholder='Search by hazard type, description or number…'
            value={search}
            onChange={e => {
              setSearch(e.target.value)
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
            <InputLabel>Status</InputLabel>
            <Select
              label='Status'
              value={statusFilter}
              onChange={e => {
                const v = e.target.value as unknown as string
                setStatusFilter(v === '' ? '' : Number(v))
                setPage(0)
              }}
            >
              {STATUS_OPTIONS.map(o => (
                <MenuItem key={String(o.value)} value={o.value}>
                  {o.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size='small' sx={{ minWidth: 145 }}>
            <InputLabel>Source</InputLabel>
            <Select
              label='Source'
              value={sourceFilter}
              onChange={e => {
                setSourceFilter(e.target.value)
                setPage(0)
              }}
            >
              {SOURCE_OPTIONS.map(o => (
                <MenuItem key={o.value} value={o.value}>
                  {o.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Tooltip title='Refresh'>
            <IconButton onClick={fetchData} size='small' sx={{ color: 'text.secondary' }}>
              <i className='ri-refresh-line' />
            </IconButton>
          </Tooltip>

          {!loading && (
            <>
              <Divider orientation='vertical' flexItem sx={{ display: { xs: 'none', sm: 'block' } }} />
              <Typography variant='caption' color='text.disabled' sx={{ whiteSpace: 'nowrap' }}>
                {totalCount} result{totalCount !== 1 ? 's' : ''}
              </Typography>
            </>
          )}
        </CardContent>
      </Card>

      {/* ── Table / Empty / Loading ── */}
      {loading ? (
        <LoadingState />
      ) : items.length === 0 ? (
        <EmptyState hasFilters={hasFilters} onCreateClick={() => setModalOpen(true)} />
      ) : (
        <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
          <TableContainer component={Paper} elevation={0}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
                  {/* Hazard */}
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      fontSize: '0.8rem',
                      textTransform: 'uppercase',
                      letterSpacing: 0.5,
                      py: 1.75
                    }}
                  >
                    Hazard
                  </TableCell>
                  {/* Scope */}
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      fontSize: '0.8rem',
                      textTransform: 'uppercase',
                      letterSpacing: 0.5,
                      py: 1.75
                    }}
                  >
                    Task / Scope
                  </TableCell>
                  {/* Source */}
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      fontSize: '0.8rem',
                      textTransform: 'uppercase',
                      letterSpacing: 0.5,
                      py: 1.75
                    }}
                  >
                    Source
                  </TableCell>
                  {/* Status */}
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      fontSize: '0.8rem',
                      textTransform: 'uppercase',
                      letterSpacing: 0.5,
                      py: 1.75
                    }}
                  >
                    Status
                  </TableCell>
                  {/* Reported */}
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      fontSize: '0.8rem',
                      textTransform: 'uppercase',
                      letterSpacing: 0.5,
                      py: 1.75
                    }}
                  >
                    Reported
                  </TableCell>
                  {/* Actions */}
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
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {items.map(item => (
                  <TableRow
                    key={item.id}
                    hover
                    onClick={() => navigateTo(item.id)}
                    sx={{ cursor: 'pointer', '&:last-child td': { border: 0 }, transition: 'background-color 0.15s' }}
                  >
                    {/* Hazard type + number + description */}
                    <TableCell sx={{ py: 2, maxWidth: 280 }}>
                      <Typography variant='body2' fontWeight={600} noWrap>
                        {item.hazardType}
                      </Typography>
                      {item.hazardTypeAr && (
                        <Typography variant='caption' color='text.secondary' dir='rtl' display='block' noWrap>
                          {item.hazardTypeAr}
                        </Typography>
                      )}
                      <Typography variant='caption' color='text.disabled' sx={{ mt: 0.25, display: 'block' }}>
                        {item.hazardNumber}
                      </Typography>
                    </TableCell>

                    {/* Task / Scope */}
                    <TableCell sx={{ py: 2, minWidth: 180 }}>
                      {item.taskOrProcess ? (
                        <>
                          <Typography variant='body2' color='text.secondary' noWrap>
                            {item.taskOrProcess}
                          </Typography>
                          {item.taskOrProcessAr && (
                            <Typography variant='caption' color='text.secondary' dir='rtl' display='block' noWrap>
                              {item.taskOrProcessAr}
                            </Typography>
                          )}
                        </>
                      ) : (
                        <Typography variant='body2' color='text.disabled'>
                          —
                        </Typography>
                      )}
                      {item.locationName && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 0.5 }}>
                          <i className='ri-map-pin-line' style={{ fontSize: 13, opacity: 0.5 }} />
                          <Typography variant='caption' color='text.disabled' noWrap>
                            {item.locationName}
                          </Typography>
                        </Box>
                      )}
                    </TableCell>

                    {/* Source */}
                    <TableCell sx={{ py: 2 }}>
                      {item.source ? (
                        <Chip
                          label={item.source}
                          size='small'
                          variant='outlined'
                          sx={{ fontWeight: 600, fontSize: '0.72rem' }}
                        />
                      ) : (
                        <Typography variant='body2' color='text.disabled'>
                          —
                        </Typography>
                      )}
                    </TableCell>

                    {/* Status */}
                    <TableCell sx={{ py: 2 }}>
                      <Chip
                        label={getStatusLabel(item.statusName, item.status)}
                        color={getStatusColor(item.status)}
                        variant='tonal'
                        size='small'
                        sx={{ fontWeight: 600 }}
                      />
                    </TableCell>

                    {/* Reported */}
                    <TableCell sx={{ py: 2 }}>
                      <Typography variant='body2'>
                        {item.reportedAt ? new Date(item.reportedAt).toLocaleDateString() : '—'}
                      </Typography>
                      <Typography variant='caption' color='text.disabled' display='block'>
                        {item.reportedByName}
                      </Typography>
                    </TableCell>

                    {/* Actions */}
                    <TableCell align='center' sx={{ py: 2 }} onClick={e => e.stopPropagation()}>
                      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                        <Tooltip title='View Details' arrow>
                          <IconButton size='small' onClick={() => navigateTo(item.id)} sx={{ color: 'primary.main' }}>
                            <i className='ri-eye-line' style={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title='Edit' arrow>
                          <IconButton
                            size='small'
                            onClick={() => {
                              setEditTarget(item)
                              setModalOpen(true)
                            }}
                            sx={{ color: 'warning.main' }}
                          >
                            <i className='ri-edit-line' style={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title='Delete' arrow>
                          <IconButton size='small' onClick={() => setDeleteTarget(item)} sx={{ color: 'error.main' }}>
                            <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Divider />

          <TablePagination
            component='div'
            count={totalCount}
            page={page}
            onPageChange={(_, p) => setPage(p)}
            rowsPerPage={pageSize}
            onRowsPerPageChange={e => {
              setPageSize(parseInt(e.target.value))
              setPage(0)
            }}
            rowsPerPageOptions={[5, 10, 25, 50]}
            sx={{ borderTop: 0 }}
          />
        </Card>
      )}

      {/* ── Create / Edit Modal ── */}
      <HazardModal
        open={modalOpen}
        editItem={editTarget}
        onClose={() => {
          setModalOpen(false)
          setEditTarget(null)
        }}
        onSuccess={saved => {
          setModalOpen(false)
          setEditTarget(null)
          setSnackbar({
            open: true,
            message: `Hazard ${editTarget ? 'updated' : 'created'} successfully.`,
            severity: 'success'
          })
          setItems(prev => {
            const exists = prev.find(i => i.id === saved.id)
            return exists ? prev.map(i => (i.id === saved.id ? saved : i)) : [saved, ...prev]
          })
          setTotalCount(c => (editTarget ? c : c + 1))
        }}
      />

      {/* ── Delete Confirm ── */}
      <JSADeleteConfirmDialog
        open={!!deleteTarget}
        jsaNumber={deleteTarget?.hazardNumber ?? deleteTarget?.hazardType}
        deleting={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />

      {/* ── Snackbar ── */}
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
    </Box>
  )
}

export default HazardListTable
