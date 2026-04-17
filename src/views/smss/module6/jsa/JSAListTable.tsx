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
  Dialog,
  DialogTitle,
  DialogContent,
  Card,
  CardContent,
  InputAdornment,
  Chip,
  Divider
} from '@mui/material'
import { getJSAPaged, deleteJSA } from '@/services/jsaService'
import type { JSAResponse, JSAPagedParams } from '@/services/jsaService'
import { JSATaskStatus } from '@/types/risk/enums'
import JSAForm from './JSAForm'
import JSAStatusChip from './components/JSAStatusChip'
import JSADeleteConfirmDialog from './components/JSADeleteConfirmDialog'

// ─── Constants ───────────────────────────────────────────────────────────────

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 0, label: 'Draft' },
  { value: 1, label: 'Approved' },
  { value: 2, label: 'Expired' }
]

// ─── Sub-components ───────────────────────────────────────────────────────────

/** Empty state shown when no JSAs match the current filter */
const EmptyState = ({ hasFilters, onCreateClick }: { hasFilters: boolean; onCreateClick: () => void }) => (
  <Card
    elevation={0}
    sx={{
      border: '2px dashed',
      borderColor: 'divider',
      borderRadius: 2,
      textAlign: 'center',
      py: 8,
      px: 3
    }}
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
      <i className='ri-file-list-3-line' style={{ fontSize: 32, opacity: 0.4 }} />
    </Box>
    <Typography variant='h6' fontWeight={600} color='text.secondary' sx={{ mb: 1 }}>
      {hasFilters ? 'No Results Found' : 'No Job Safety Analyses'}
    </Typography>
    <Typography variant='body2' color='text.disabled' sx={{ mb: 3, maxWidth: 340, mx: 'auto' }}>
      {hasFilters
        ? "Try adjusting your search or filter to find what you're looking for."
        : 'Start by creating your first JSA to document task safety analysis.'}
    </Typography>
    {!hasFilters && (
      <Button variant='contained' startIcon={<i className='ri-add-line' />} onClick={onCreateClick}>
        Create JSA
      </Button>
    )}
  </Card>
)

/** Loading skeleton rows */
const LoadingState = () => (
  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 10 }}>
    <CircularProgress size={36} />
  </Box>
)

// ─── Main Component ───────────────────────────────────────────────────────────

const JSAListTable = () => {
  const router = useRouter()
  const { lang: locale } = useParams()

  // ── State ──
  const [items, setItems] = useState<JSAResponse[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<number | ''>('')
  const [editTarget, setEditTarget] = useState<JSAResponse | null>(null)

  // Delete confirm state
  const [deleteTarget, setDeleteTarget] = useState<JSAResponse | null>(null)
  const [deleting, setDeleting] = useState(false)

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  // ── Data fetching (unchanged) ──
  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const params: JSAPagedParams = {
        Page: page + 1,
        PageSize: pageSize,
        SearchTerm: search || undefined,
        status: statusFilter !== '' ? String(statusFilter) : undefined
      }
      const res = await getJSAPaged(params)
      setItems(res.items || [])
      setTotalCount(res.totalCount || 0)
    } catch {
      setSnackbar({ open: true, message: 'Failed to load JSA list.', severity: 'error' })
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, search, statusFilter])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // ── Delete (replaces window.confirm) ──
  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteJSA(deleteTarget.id)
      setSnackbar({ open: true, message: 'JSA deleted successfully.', severity: 'success' })
      setDeleteTarget(null)
      fetchData()
    } catch {
      setSnackbar({ open: true, message: 'Failed to delete JSA.', severity: 'error' })
    } finally {
      setDeleting(false)
    }
  }

  const navigateTo = (id: string) => router.push(`/${locale}/risk-management/job-risk-analysis/${id}`)
  const hasFilters = !!search || statusFilter !== ''

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* ── Page Header ── */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant='h5' fontWeight={700}>
            Job Safety Analysis
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.25 }}>
            Manage and track all job safety analyses across your organization
          </Typography>
        </Box>
        <Button
          variant='contained'
          startIcon={<i className='ri-add-line' />}
          onClick={() => router.push(`/${locale}/risk-management/job-risk-analysis/create`)}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          Create JSA
        </Button>
      </Box>

      {/* ── Filter Card ── */}
      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
        <CardContent
          sx={{
            display: 'flex',
            gap: 2,
            alignItems: 'center',
            flexWrap: 'wrap',
            py: '14px !important'
          }}
        >
          <TextField
            size='small'
            placeholder='Search by task name or JSA number…'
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

          <FormControl size='small' sx={{ minWidth: 160 }}>
            <InputLabel>Status</InputLabel>
            <Select
              label='Status'
              value={statusFilter}
              onChange={e => {
                setStatusFilter(e.target.value as number | '')
                setPage(0)
              }}
            >
              {STATUS_OPTIONS.map(opt => (
                <MenuItem key={String(opt.value)} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Tooltip title='Refresh'>
            <IconButton onClick={fetchData} size='small' sx={{ color: 'text.secondary' }}>
              <i className='ri-refresh-line' />
            </IconButton>
          </Tooltip>

          {/* Result count */}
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
        <EmptyState
          hasFilters={hasFilters}
          onCreateClick={() => router.push(`/${locale}/risk-management/job-risk-analysis/create`)}
        />
      ) : (
        <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
          <TableContainer component={Paper} elevation={0}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
                  {/* Task / JSA# */}
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      fontSize: '0.8rem',
                      textTransform: 'uppercase',
                      letterSpacing: 0.5,
                      py: 1.75
                    }}
                  >
                    Task
                  </TableCell>
                  {/* Scope (location + dept merged) */}
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      fontSize: '0.8rem',
                      textTransform: 'uppercase',
                      letterSpacing: 0.5,
                      py: 1.75
                    }}
                  >
                    Scope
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
                  {/* Steps */}
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      fontSize: '0.8rem',
                      textTransform: 'uppercase',
                      letterSpacing: 0.5,
                      py: 1.75
                    }}
                  >
                    Steps
                  </TableCell>
                  {/* Created */}
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      fontSize: '0.8rem',
                      textTransform: 'uppercase',
                      letterSpacing: 0.5,
                      py: 1.75
                    }}
                  >
                    Created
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
                {items.map(jsa => (
                  <TableRow
                    key={jsa.id}
                    hover
                    onClick={() => navigateTo(jsa.id)}
                    sx={{
                      cursor: 'pointer',
                      '&:last-child td': { border: 0 },
                      transition: 'background-color 0.15s'
                    }}
                  >
                    {/* Task + JSA# */}
                    <TableCell sx={{ py: 2, maxWidth: 280 }}>
                      <Typography variant='body2' fontWeight={600} noWrap>
                        {jsa.taskName}
                      </Typography>
                      {jsa.taskNameAr && (
                        <Typography variant='caption' color='text.secondary' dir='rtl' display='block' noWrap>
                          {jsa.taskNameAr}
                        </Typography>
                      )}
                      <Typography variant='caption' color='text.disabled' sx={{ mt: 0.25, display: 'block' }}>
                        {jsa.jsaNumber}
                      </Typography>
                    </TableCell>

                    {/* Scope: location + department merged */}
                    <TableCell sx={{ py: 2, minWidth: 180 }}>
                      {jsa.locationName && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.5 }}>
                          <i className='ri-map-pin-line' style={{ fontSize: 13, opacity: 0.5 }} />
                          <Typography variant='body2' color='text.secondary' noWrap>
                            {jsa.locationName}
                          </Typography>
                        </Box>
                      )}
                      {jsa.departmentName && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                          <i className='ri-building-line' style={{ fontSize: 13, opacity: 0.5 }} />
                          <Typography variant='body2' color='text.secondary' noWrap>
                            {jsa.departmentName}
                          </Typography>
                        </Box>
                      )}
                      {!jsa.locationName && !jsa.departmentName && (
                        <Typography variant='body2' color='text.disabled'>
                          —
                        </Typography>
                      )}
                    </TableCell>

                    {/* Status */}
                    <TableCell sx={{ py: 2 }}>
                      <JSAStatusChip status={jsa.status as JSATaskStatus} />
                    </TableCell>

                    {/* Steps count */}
                    <TableCell sx={{ py: 2 }}>
                      <Chip
                        label={jsa.steps?.length ?? 0}
                        size='small'
                        variant='tonal'
                        color='primary'
                        sx={{ fontWeight: 600, minWidth: 32 }}
                      />
                    </TableCell>

                    {/* Created */}
                    <TableCell sx={{ py: 2 }}>
                      <Typography variant='body2'>{new Date(jsa.createdAt).toLocaleDateString()}</Typography>
                      <Typography variant='caption' color='text.disabled' display='block'>
                        {jsa.createdByName}
                      </Typography>
                    </TableCell>

                    {/* Actions — stop propagation so row click doesn't fire */}
                    <TableCell align='center' sx={{ py: 2 }} onClick={e => e.stopPropagation()}>
                      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                        <Tooltip title='View Details' arrow>
                          <IconButton size='small' onClick={() => navigateTo(jsa.id)} sx={{ color: 'primary.main' }}>
                            <i className='ri-eye-line' style={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>

                        {jsa.status === JSATaskStatus.Draft && (
                          <Tooltip title='Edit' arrow>
                            <IconButton size='small' onClick={() => setEditTarget(jsa)} sx={{ color: 'warning.main' }}>
                              <i className='ri-edit-line' style={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                        )}

                        {jsa.status === JSATaskStatus.Draft && (
                          <Tooltip title='Delete' arrow>
                            <IconButton size='small' onClick={() => setDeleteTarget(jsa)} sx={{ color: 'error.main' }}>
                              <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                        )}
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

      {/* ── Edit Dialog (unchanged) ── */}
      <Dialog open={!!editTarget} onClose={() => setEditTarget(null)} maxWidth='lg' fullWidth>
        <DialogTitle>Edit JSA — {editTarget?.jsaNumber}</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          {editTarget && (
            <JSAForm
              editJSA={editTarget}
              onSuccess={updated => {
                setEditTarget(null)
                setSnackbar({ open: true, message: 'JSA updated successfully.', severity: 'success' })
                setItems(prev => prev.map(item => (item.id === updated.id ? updated : item)))
              }}
              onCancel={() => setEditTarget(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* ── Delete Confirm Dialog (replaces window.confirm) ── */}
      <JSADeleteConfirmDialog
        open={!!deleteTarget}
        jsaNumber={deleteTarget?.jsaNumber}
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

export default JSAListTable
