'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Box,
  Typography,
  IconButton,
  Tooltip,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Card,
  Chip,
  Divider,
  TablePagination,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Alert
} from '@mui/material'
import { useParams } from 'next/navigation'
import { useTheme, alpha } from '@mui/material/styles'
import type { EvacuationListItemDto, EvacuationDetailDto, TeamAssignmentDto } from '../types/evacuation-contracts'
import EvacuationStatusBadge from './EvacuationStatusBadge'
import EditEvacuationForm from '../detail/EditEvacuationForm'
import { deleteEvacuationAction } from '@/server/actions/evacuationActions'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { useEvacuationTranslations } from '@/hooks/useEvacuationTranslations'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

// ─── Edit condition — mirrors EvacuationDetail exactly ───────────────────────
// Edit is only allowed when status === 0 (Planned)
const canEdit = (status: number) => status === 0

// ─── Delete condition ─────────────────────────────────────────────────────────
// Admin can delete any evacuation regardless of status
const canDelete = (_status: number) => true

interface EvacuationTableProps {
  data: EvacuationListItemDto[]
  loading: boolean
  error: string | null
  pagination: { pageIndex: number; pageSize: number }
  totalCount: number
  langValue: string
  ssrTeamAssignments?: TeamAssignmentDto[]
  ssrUsers?: { id: string; fullName: string; fullNameAr: string; userName: string }[]
  ssrSites?: { id: string; name: string; nameAr: string }[]
  ssrDepartments?: { id: string; name: string; nameAr?: string }[]
  onEditSuccess?: () => void
  onDeleteSuccess?: () => void
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
}

const EvacuationTable = ({
  data,
  loading,
  error,
  pagination,
  totalCount,
  langValue,
  ssrTeamAssignments = [],
  ssrUsers = [],
  ssrSites = [],
  ssrDepartments = [],
  onEditSuccess,
  onDeleteSuccess,
  onPageChange,
  onPageSizeChange
}: EvacuationTableProps) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const t = useEvacuationTranslations()
  const theme = useTheme()

  // Edit state
  const [editTarget, setEditTarget] = useState<EvacuationDetailDto | null>(null)
  const [editLoading, setEditLoading] = useState<string | null>(null)
  const [editOpen, setEditOpen] = useState(false)

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; number: string } | null>(null)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  const handleEditClick = async (id: string) => {
    setEditLoading(id)
    try {
      const { default: axiosInstance } = await import('@/libs/axios')
      const res = await axiosInstance.get(ENDPOINT_PATHS.evacuation.byId(id))
      setEditTarget(res.data)
      setEditOpen(true)
    } catch {
      // silently fail — user can navigate to detail page instead
    } finally {
      setEditLoading(null)
    }
  }

  const handleEditSuccess = async () => {
    setEditOpen(false)
    setEditTarget(null)
    onEditSuccess?.()
  }

  const handleDeleteClick = (id: string, evacuationNumber: string) => {
    setDeleteTarget({ id, number: evacuationNumber })
    setDeleteError('')
    setDeleteConfirmOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    setDeleteError('')
    try {
      const result = await deleteEvacuationAction(deleteTarget.id)
      if (!result.success) {
        setDeleteError(result.error || t.table.deleteDialog.failed)
        return
      }
      setDeleteConfirmOpen(false)
      setDeleteTarget(null)
      onDeleteSuccess?.()
    } catch {
      setDeleteError(t.form.errors.unexpectedError)
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    { key: 'evacuationNumber', label: t.table.columns.evacuationNumber },
    { key: 'type', label: t.table.columns.type },
    { key: 'status', label: t.table.columns.status },
    { key: 'location', label: t.table.columns.location },
    { key: 'startTime', label: t.table.columns.startTime },
    { key: 'endTime', label: t.table.columns.endTime }
  ]

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden', borderRadius: '14px' }}>
      <TableContainer component={Paper} elevation={0} sx={{ overflowX: 'auto', scrollbarWidth: 'thin' }}>
        <Table sx={{ tableLayout: 'auto', minWidth: 900 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
              {columns.map((col, index) => (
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
                      zIndex: 1,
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
                  width: 120,
                  position: 'sticky',
                  right: 0,
                  zIndex: 1,
                  bgcolor: 'customColors.tableHeaderBg',
                  borderLeft: '1px solid',
                  borderColor: 'divider'
                }}
              >
                {t.table.columns.actions}
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {loading ? (
              [...Array(pagination.pageSize)].map((_, i) => (
                <TableRow key={`sk-${i}`}>
                  {[...Array(7)].map((_, c) => (
                    <TableCell key={c}>
                      <Skeleton variant='text' animation='wave' height={24} width={c === 0 ? '80%' : '60%'} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : error ? (
              <TableRow>
                <TableCell colSpan={7}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, py: 4 }}>
                    <i
                      className='ri-error-warning-line'
                      style={{ fontSize: 20, color: 'var(--mui-palette-error-main)' }}
                    />
                    <Typography variant='body2' color='error.main' fontWeight={500}>
                      {error}
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7}>
                  <Box sx={{ textAlign: 'center', py: 6 }}>
                    <i className='ri-run-line' style={{ fontSize: 40, opacity: 0.2 }} />
                    <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>
                      {t.table.empty}
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              data.map(ev => (
                <TableRow key={ev.id} hover sx={{ cursor: 'pointer', '&:last-child td': { border: 0 } }}>
                  {/* Evacuation number — sticky */}
                  <TableCell
                    sx={{
                      py: 2,
                      px: 2,
                      minWidth: 160,
                      verticalAlign: 'top',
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
                        className='ri-run-line'
                        style={{ fontSize: 13, color: 'var(--mui-palette-warning-main)', opacity: 0.8 }}
                      />
                      <Typography
                        variant='caption'
                        color='warning.dark'
                        fontWeight={700}
                        sx={{ fontFamily: 'monospace', whiteSpace: 'nowrap' }}
                      >
                        {ev.evacuationNumber}
                      </Typography>
                    </Box>
                    {ev.isEmergency && (
                      <Box sx={{ mt: 0.5 }}>
                        <Chip
                          size='small'
                          icon={<i className='ri-alarm-warning-line' style={{ fontSize: 10, marginLeft: 6 }} />}
                          label={t.table.typeLabel.emergency}
                          sx={{
                            height: 20,
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            color: 'error.dark',
                            bgcolor: 'error.lighter',
                            border: 'none',
                            '& .MuiChip-label': { px: 0.75 },
                            '& .MuiChip-icon': { color: 'error.dark', ml: 0.5 }
                          }}
                        />
                      </Box>
                    )}
                  </TableCell>

                  {/* Type */}
                  <TableCell sx={{ py: 2, px: 2, minWidth: 120, verticalAlign: 'top' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                      <i
                        className={ev.type === 0 ? 'ri-shield-check-line' : 'ri-alarm-warning-line'}
                        style={{
                          fontSize: 13,
                          color: ev.type === 0 ? 'var(--mui-palette-info-main)' : 'var(--mui-palette-error-main)',
                          opacity: 0.8
                        }}
                      />
                      <Typography variant='body2' fontWeight={600} color='text.primary'>
                        {ev.type === 0 ? t.type.drill : t.type.actual}
                      </Typography>
                    </Box>
                  </TableCell>

                  {/* Status */}
                  <TableCell sx={{ py: 2, px: 2, minWidth: 130, verticalAlign: 'top' }}>
                    <EvacuationStatusBadge status={ev.status} statusName={ev.statusName} size='small' />
                  </TableCell>

                  {/* Location */}
                  <TableCell sx={{ py: 2, px: 2, minWidth: 160, verticalAlign: 'top' }}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75 }}>
                      <i className='ri-map-pin-line' style={{ fontSize: 13, opacity: 0.5, marginTop: 2 }} />
                      <Typography variant='body2' color='text.primary'>
                        {ev.location || '—'}
                      </Typography>
                    </Box>
                  </TableCell>

                  {/* Start Time */}
                  <TableCell sx={{ py: 2, px: 2, minWidth: 160, verticalAlign: 'top' }}>
                    <Typography variant='body2' color='text.secondary'>
                      {formatDate(ev.startTime)}
                    </Typography>
                  </TableCell>

                  {/* End Time */}
                  <TableCell sx={{ py: 2, px: 2, minWidth: 160, verticalAlign: 'top' }}>
                    <Typography variant='body2' color='text.secondary'>
                      {formatDate(ev.endTime)}
                    </Typography>
                  </TableCell>

                  {/* Actions — sticky */}
                  <TableCell
                    align='center'
                    sx={{
                      py: 2,
                      px: 1,
                      width: 100,
                      verticalAlign: 'top',
                      position: 'sticky',
                      right: 0,
                      zIndex: 1,
                      bgcolor: 'background.paper',
                      borderLeft: '1px solid',
                      borderColor: 'divider'
                    }}
                    onClick={e => e.stopPropagation()}
                  >
                    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                      {/* Edit — only when Planned (status === 0), mirrors detail page condition */}
                      {canEdit(ev.status) && (
                        <PermissionGate permission={PERMISSIONS.EVACUATION.EDIT}>
                          <Tooltip title={t.common.edit} arrow>
                            <IconButton
                              size='small'
                              sx={{ color: 'warning.main' }}
                              disabled={editLoading === ev.id}
                              onClick={() => handleEditClick(ev.id)}
                            >
                              {editLoading === ev.id ? (
                                <CircularProgress size={14} color='inherit' />
                              ) : (
                                <i className='ri-edit-line' style={{ fontSize: 16 }} />
                              )}
                            </IconButton>
                          </Tooltip>
                        </PermissionGate>
                      )}

                      {/* Delete — only when Planned (status === 0) */}
                      {canDelete(ev.status) && (
                        <PermissionGate permission={PERMISSIONS.EVACUATION.CANCEL}>
                          <Tooltip title={t.common.delete} arrow>
                            <IconButton
                              size='small'
                              sx={{ color: 'error.main' }}
                              onClick={() => handleDeleteClick(ev.id, ev.evacuationNumber)}
                            >
                              <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                        </PermissionGate>
                      )}

                      {/* View */}
                      <Tooltip title={t.common.view} arrow>
                        <Link
                          href={`/${langValue}/operations-safety/evacuations/${ev.id}`}
                          style={{ textDecoration: 'none' }}
                        >
                          <IconButton size='small' sx={{ color: 'primary.main' }}>
                            <i className='ri-eye-line' style={{ fontSize: 16 }} />
                          </IconButton>
                        </Link>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Divider />

      <TablePagination
        component='div'
        count={totalCount}
        page={pagination.pageIndex}
        onPageChange={(_, page) => onPageChange(page)}
        rowsPerPage={pagination.pageSize}
        onRowsPerPageChange={e => onPageSizeChange(Number(e.target.value))}
        rowsPerPageOptions={[5, 10, 25]}
        labelRowsPerPage={t.common.rowsPerPage}
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} ${t.common.of} ${count}`}
        sx={{ borderTop: 0 }}
      />

      {/* Edit form — mounted once, opened on demand */}
      {editTarget && (
        <EditEvacuationForm
          open={editOpen}
          setOpen={open => {
            setEditOpen(open)
            if (!open) setEditTarget(null)
          }}
          evacuation={editTarget}
          ssrTeamAssignments={ssrTeamAssignments}
          ssrUsers={ssrUsers}
          ssrSites={ssrSites}
          ssrDepartments={ssrDepartments}
          onSuccess={handleEditSuccess}
        />
      )}

      {/* Delete confirmation dialog */}
      <Dialog
        open={deleteConfirmOpen}
        onClose={() => !deleting && setDeleteConfirmOpen(false)}
        fullWidth
        maxWidth='xs'
        PaperProps={{ sx: { borderRadius: '14px' } }}
      >
        <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '10px',
                bgcolor: alpha(theme.palette.error.main, 0.1),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <i className='ri-delete-bin-line' style={{ fontSize: 18, color: theme.palette.error.main }} />
            </Box>
            {t.table.deleteDialog.title}
          </Box>
        </DialogTitle>
        <DialogContent>
          {deleteError && (
            <Alert severity='error' sx={{ mb: 2, borderRadius: '10px' }}>
              {deleteError}
            </Alert>
          )}
          <Typography variant='body2' color='text.secondary'>
            {t.table.deleteDialog.message.replace('{number}', deleteTarget?.number ?? '')}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button
            onClick={() => setDeleteConfirmOpen(false)}
            disabled={deleting}
            color='inherit'
            sx={{ borderRadius: '10px' }}
          >
            {t.form.actions.cancel}
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            variant='contained'
            color='error'
            disabled={deleting}
            startIcon={deleting ? <CircularProgress size={14} color='inherit' /> : <i className='ri-delete-bin-line' />}
            sx={{ borderRadius: '10px', fontWeight: 700 }}
          >
            {deleting ? t.table.deleteDialog.deleting : t.table.deleteDialog.confirm}
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  )
}

export default EvacuationTable
