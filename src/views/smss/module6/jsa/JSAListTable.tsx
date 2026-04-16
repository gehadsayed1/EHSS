'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'
import {
  Box,
  Typography,
  Chip,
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
  DialogContent
} from '@mui/material'
import { getJSAPaged, deleteJSA } from '@/services/jsaService'
import type { JSAResponse, JSAPagedParams } from '@/services/jsaService'
import { JSATaskStatus } from '@/types/risk/enums'
import JSAForm from './JSAForm'

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 0, label: 'Draft' },
  { value: 1, label: 'Approved' },
  { value: 2, label: 'Expired' }
]

const statusChipColor = (status: number): 'default' | 'success' | 'error' => {
  if (status === JSATaskStatus.Approved) return 'success'
  if (status === JSATaskStatus.Expired) return 'error'
  return 'default'
}

const JSAListTable = () => {
  const router = useRouter()
  const { lang: locale } = useParams()

  const [items, setItems] = useState<JSAResponse[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<number | ''>('')
  const [editTarget, setEditTarget] = useState<JSAResponse | null>(null)
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const params: JSAPagedParams = {
        Page: page + 1,
        PageSize: pageSize,
        SearchTerm: search || undefined,
        status: statusFilter !== '' ? statusFilter : undefined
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

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this JSA? This cannot be undone.')) return
    try {
      await deleteJSA(id)
      setSnackbar({ open: true, message: 'JSA deleted.', severity: 'success' })
      fetchData()
    } catch {
      setSnackbar({ open: true, message: 'Failed to delete JSA.', severity: 'error' })
    }
  }

  return (
    <Box>
      {/* Header */}
      <Box
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3, flexWrap: 'wrap', gap: 2 }}
      >
        <Typography variant='h5' fontWeight={700}>
          Job Safety Analysis
        </Typography>
        <Button
          variant='contained'
          startIcon={<i className='ri-add-line' />}
          onClick={() => router.push(`/${locale}/risk-management/job-risk-analysis/create`)}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          Create JSA
        </Button>
      </Box>

      {/* Filters */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <TextField
          size='small'
          placeholder='Search JSA...'
          value={search}
          onChange={e => {
            setSearch(e.target.value)
            setPage(0)
          }}
          InputProps={{
            startAdornment: (
              <i className='ri-search-line' style={{ marginRight: 8, color: 'var(--mui-palette-text-disabled)' }} />
            )
          }}
          sx={{ minWidth: 240 }}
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
        <IconButton onClick={fetchData} size='small' sx={{ color: 'text.secondary' }}>
          <i className='ri-refresh-line' />
        </IconButton>
      </Box>

      {/* Table */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : items.length === 0 ? (
        <Box
          sx={{
            textAlign: 'center',
            py: 8,
            border: '2px dashed',
            borderColor: 'divider',
            borderRadius: 2,
            bgcolor: 'action.hover'
          }}
        >
          <i className='ri-file-list-3-line' style={{ fontSize: 48, color: 'var(--mui-palette-text-disabled)' }} />
          <Typography variant='h6' color='text.secondary' sx={{ mt: 2, mb: 1 }}>
            No JSAs Found
          </Typography>
          <Typography variant='body2' color='text.disabled' sx={{ mb: 3 }}>
            Create your first Job Safety Analysis to get started.
          </Typography>
          <Button
            variant='outlined'
            size='small'
            startIcon={<i className='ri-add-line' />}
            onClick={() => router.push(`/${locale}/risk-management/job-risk-analysis/create`)}
          >
            Create JSA
          </Button>
        </Box>
      ) : (
        <>
          <TableContainer
            component={Paper}
            elevation={0}
            sx={{ border: '1px solid', borderColor: 'grey.300', borderRadius: 0, overflow: 'hidden' }}
          >
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'action.hover' }}>
                  {[
                    'JSA #',
                    'Task Name',
                    'Location',
                    'Department',
                    'Status',
                    'Steps',
                    'Created By',
                    'Created',
                    'Actions'
                  ].map(col => (
                    <TableCell
                      key={col}
                      sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }}
                      align={col === 'Actions' ? 'center' : 'left'}
                    >
                      {col}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {items.map(jsa => (
                  <TableRow
                    key={jsa.id}
                    sx={{ '&:hover': { bgcolor: 'action.hover' }, '&:last-child td': { border: 0 } }}
                  >
                    {/* JSA # */}
                    <TableCell sx={{ py: 2 }}>
                      <Typography variant='caption' color='text.disabled'>
                        {jsa.jsaNumber}
                      </Typography>
                    </TableCell>
                    {/* Task Name */}
                    <TableCell sx={{ py: 2 }}>
                      <Typography variant='body2' fontWeight={600}>
                        {jsa.taskName}
                      </Typography>
                      {jsa.taskNameAr && (
                        <Typography variant='caption' color='text.secondary' dir='rtl' display='block'>
                          {jsa.taskNameAr}
                        </Typography>
                      )}
                    </TableCell>
                    {/* Location */}
                    <TableCell sx={{ py: 2 }}>
                      <Typography variant='body2'>{jsa.locationName ?? '—'}</Typography>
                    </TableCell>
                    {/* Department */}
                    <TableCell sx={{ py: 2 }}>
                      <Typography variant='body2'>{jsa.departmentName ?? '—'}</Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2 }}>
                      <Chip
                        label={JSATaskStatus.getEnglishName(jsa.status as JSATaskStatus)}
                        size='small'
                        color={statusChipColor(jsa.status)}
                        sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                      />
                    </TableCell>
                    <TableCell sx={{ py: 2 }}>
                      <Chip label={jsa.steps?.length ?? 0} size='small' variant='outlined' color='primary' />
                    </TableCell>
                    <TableCell sx={{ py: 2 }}>
                      <Typography variant='body2'>{jsa.createdByName}</Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2 }}>
                      <Typography variant='body2'>{new Date(jsa.createdAt).toLocaleDateString()}</Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2 }} align='center'>
                      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                        <Tooltip title='View'>
                          <IconButton
                            size='small'
                            onClick={() => router.push(`/${locale}/risk-management/job-risk-analysis/${jsa.id}`)}
                            sx={{
                              color: 'primary.main',
                              border: '1px solid',
                              borderColor: 'primary.main',
                              bgcolor: 'primary.lighter',
                              p: 1.25
                            }}
                          >
                            <i className='ri-eye-line' style={{ fontSize: 14 }} />
                          </IconButton>
                        </Tooltip>
                        {jsa.status === JSATaskStatus.Draft && (
                          <Tooltip title='Edit'>
                            <IconButton
                              size='small'
                              onClick={() => setEditTarget(jsa)}
                              sx={{
                                color: 'warning.main',
                                border: '1px solid',
                                borderColor: 'warning.main',
                                bgcolor: 'warning.lighter',
                                p: 1.25
                              }}
                            >
                              <i className='ri-edit-line' style={{ fontSize: 14 }} />
                            </IconButton>
                          </Tooltip>
                        )}
                        {jsa.status === JSATaskStatus.Draft && (
                          <Tooltip title='Delete'>
                            <IconButton
                              size='small'
                              onClick={() => handleDelete(jsa.id)}
                              sx={{
                                color: 'error.main',
                                border: '1px solid',
                                borderColor: 'error.main',
                                bgcolor: 'error.lighter',
                                p: 1.25
                              }}
                            >
                              <i className='ri-delete-bin-line' style={{ fontSize: 14 }} />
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
          />
        </>
      )}

      <Dialog open={!!editTarget} onClose={() => setEditTarget(null)} maxWidth='lg' fullWidth>
        <DialogTitle>Edit JSA — {editTarget?.jsaNumber}</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          {editTarget && (
            <JSAForm
              editJSA={editTarget}
              onSuccess={updated => {
                setEditTarget(null)
                setSnackbar({ open: true, message: 'JSA updated.', severity: 'success' })
                // Refresh the row in-place
                setItems(prev => prev.map(item => (item.id === updated.id ? updated : item)))
              }}
              onCancel={() => setEditTarget(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar(s => ({ ...s, open: false }))}>
        <Alert severity={snackbar.severity} onClose={() => setSnackbar(s => ({ ...s, open: false }))}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default JSAListTable
