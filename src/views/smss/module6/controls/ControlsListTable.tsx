'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'
import {
  Box,
  Typography,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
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
  Alert,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Avatar
} from '@mui/material'
import { getControls, deleteControl } from '@/services/controlService'
import type { ControlItem } from '@/services/controlService'
import { getUsers } from '@/services/usersService'
import type { User } from '@/services/usersService'
import { CONTROL_TYPES } from '@/constants/controlTypes'
import { getLocalizedUrl } from '@/utils/i18n'
import type { Locale } from '@configs/i18n'
import ControlModal from './ControlModal'
import JSADeleteConfirmDialog from '@/views/smss/module6/jsa/components/JSADeleteConfirmDialog'

// ─── Verification status helpers ──────────────────────────────────────────────

const VERIFICATION_OPTIONS = [
  { value: '' as const, label: 'All Statuses' },
  { value: 0 as const, label: 'Not Verified' },
  { value: 1 as const, label: 'In Progress' },
  { value: 2 as const, label: 'Verified' }
]

const getVerificationChip = (status?: number) => {
  if (status === 2) return { label: 'Verified', color: 'success' as const, emoji: '🟢' }
  if (status === 1) return { label: 'In Progress', color: 'warning' as const, emoji: '🟡' }
  return { label: 'Not Verified', color: 'error' as const, emoji: '🔴' }
}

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
      <i className='ri-shield-check-line' style={{ fontSize: 32, opacity: 0.4 }} />
    </Box>
    <Typography variant='h6' fontWeight={600} color='text.secondary' sx={{ mb: 1 }}>
      {hasFilters ? 'No Results Found' : 'No Controls Registered'}
    </Typography>
    <Typography variant='body2' color='text.disabled' sx={{ mb: 3, maxWidth: 340, mx: 'auto' }}>
      {hasFilters
        ? "Try adjusting your search or filter to find what you're looking for."
        : 'Start by creating your first risk control measure.'}
    </Typography>
    {!hasFilters && (
      <Button variant='contained' startIcon={<i className='ri-add-line' />} onClick={onCreateClick}>
        Create Control
      </Button>
    )}
  </Card>
)

const LoadingState = () => (
  <Box
    sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', py: 10, gap: 1.5 }}
  >
    <CircularProgress size={36} />
    <Typography variant='body2' color='text.secondary'>
      Loading controls from all risks…
    </Typography>
    <Typography variant='caption' color='text.disabled'>
      This may take a moment on first load
    </Typography>
  </Box>
)

// ─── Component ────────────────────────────────────────────────────────────────

const ControlsListTable = () => {
  const { lang: locale } = useParams()
  const router = useRouter()

  const [items, setItems] = useState<ControlItem[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [controlTypeFilter, setControlTypeFilter] = useState<number | ''>('')
  const [verificationFilter, setVerificationFilter] = useState<number | ''>('')
  const [responsibleUserFilter, setResponsibleUserFilter] = useState('')

  const [users, setUsers] = useState<User[]>([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<ControlItem | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ControlItem | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  // Load users for filter dropdown
  useEffect(() => {
    getUsers()
      .then(u => setUsers((u as any) ?? []))
      .catch(() => {})
  }, [])

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getControls({
        Page: page + 1,
        PageSize: pageSize,
        SearchTerm: search || undefined,
        controlType: controlTypeFilter !== '' ? controlTypeFilter : undefined,
        verificationStatus: verificationFilter !== '' ? verificationFilter : undefined,
        responsibleUserId: responsibleUserFilter || undefined
      })
      setItems(res.items ?? [])
      setTotalCount(res.totalCount ?? 0)
    } catch {
      setSnackbar({ open: true, message: 'Failed to load controls.', severity: 'error' })
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, search, controlTypeFilter, verificationFilter, responsibleUserFilter])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteControl(deleteTarget.id)
      setSnackbar({ open: true, message: 'Control deleted successfully.', severity: 'success' })
      setDeleteTarget(null)
      fetchData()
    } catch {
      setSnackbar({ open: true, message: 'Failed to delete control.', severity: 'error' })
    } finally {
      setDeleting(false)
    }
  }

  const hasFilters = !!search || controlTypeFilter !== '' || verificationFilter !== '' || !!responsibleUserFilter

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* ── Page Header ── */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant='h5' fontWeight={700}>
            Controls Management
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.25 }}>
            Manage and track all risk control measures across your organization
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
          Create Control
        </Button>
      </Box>

      {/* ── Filter Card ── */}
      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
        <CardContent sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap', py: '14px !important' }}>
          <TextField
            size='small'
            placeholder='Search by description, control number…'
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

          <FormControl size='small' sx={{ minWidth: 175 }}>
            <InputLabel>Control Type</InputLabel>
            <Select
              label='Control Type'
              value={controlTypeFilter}
              onChange={e => {
                const v = e.target.value as unknown as string
                setControlTypeFilter(v === '' ? '' : Number(v))
                setPage(0)
              }}
            >
              <MenuItem value=''>All Types</MenuItem>
              {CONTROL_TYPES.map(t => (
                <MenuItem key={t.index} value={t.index}>
                  {t.englishName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size='small' sx={{ minWidth: 165 }}>
            <InputLabel>Verification</InputLabel>
            <Select
              label='Verification'
              value={verificationFilter}
              onChange={e => {
                const v = e.target.value as unknown as string
                setVerificationFilter(v === '' ? '' : Number(v))
                setPage(0)
              }}
            >
              {VERIFICATION_OPTIONS.map(o => (
                <MenuItem key={String(o.value)} value={o.value}>
                  {o.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size='small' sx={{ minWidth: 175 }}>
            <InputLabel>Responsible User</InputLabel>
            <Select
              label='Responsible User'
              value={responsibleUserFilter}
              onChange={e => {
                setResponsibleUserFilter(e.target.value)
                setPage(0)
              }}
            >
              <MenuItem value=''>All Users</MenuItem>
              {users.map(u => (
                <MenuItem key={u.id} value={u.id}>
                  {(u as any).fullName ?? (u as any).userName ?? u.id}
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
        <EmptyState
          hasFilters={hasFilters}
          onCreateClick={() => {
            setEditTarget(null)
            setModalOpen(true)
          }}
        />
      ) : (
        <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
          <TableContainer component={Paper} elevation={0}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      fontSize: '0.8rem',
                      textTransform: 'uppercase',
                      letterSpacing: 0.5,
                      py: 1.75
                    }}
                  >
                    Control
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      fontSize: '0.8rem',
                      textTransform: 'uppercase',
                      letterSpacing: 0.5,
                      py: 1.75
                    }}
                  >
                    Linked Risk
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      fontSize: '0.8rem',
                      textTransform: 'uppercase',
                      letterSpacing: 0.5,
                      py: 1.75
                    }}
                  >
                    Type
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      fontSize: '0.8rem',
                      textTransform: 'uppercase',
                      letterSpacing: 0.5,
                      py: 1.75
                    }}
                  >
                    Responsible
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      fontSize: '0.8rem',
                      textTransform: 'uppercase',
                      letterSpacing: 0.5,
                      py: 1.75
                    }}
                  >
                    Due Date
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      fontSize: '0.8rem',
                      textTransform: 'uppercase',
                      letterSpacing: 0.5,
                      py: 1.75
                    }}
                  >
                    Verification
                  </TableCell>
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
                {items.map(ctrl => {
                  const verification = getVerificationChip(ctrl.verificationStatus)
                  const ctrlType = CONTROL_TYPES.find(t => t.index === ctrl.controlType)
                  const initials = ctrl.responsibleUserName?.charAt(0)?.toUpperCase() ?? '?'

                  return (
                    <TableRow
                      key={ctrl.id}
                      hover
                      sx={{ '&:last-child td': { border: 0 }, transition: 'background-color 0.15s' }}
                    >
                      {/* Control number + description */}
                      <TableCell sx={{ py: 2, maxWidth: 280 }}>
                        {ctrl.controlNumber && (
                          <Typography
                            variant='caption'
                            color='primary.main'
                            fontWeight={700}
                            sx={{ fontFamily: 'monospace', display: 'block', mb: 0.25 }}
                          >
                            {ctrl.controlNumber}
                          </Typography>
                        )}
                        <Typography variant='body2' fontWeight={600} noWrap>
                          {ctrl.description}
                        </Typography>
                        {ctrl.descriptionAr && (
                          <Typography variant='caption' color='text.secondary' dir='rtl' display='block' noWrap>
                            {ctrl.descriptionAr}
                          </Typography>
                        )}
                      </TableCell>

                      {/* Linked Risk — clickable, navigates to risk detail controls tab */}
                      <TableCell sx={{ py: 2, minWidth: 180 }}>
                        {ctrl.riskRegisterId ? (
                          <Tooltip title='Open Risk Detail' arrow>
                            <Box
                              onClick={e => {
                                e.stopPropagation()
                                router.push(
                                  getLocalizedUrl(`/apps/risk/${ctrl.riskRegisterId}/controls`, locale as Locale)
                                )
                              }}
                              sx={{
                                display: 'inline-flex',
                                flexDirection: 'column',
                                gap: 0.25,
                                cursor: 'pointer',
                                '&:hover .risk-title': { color: 'primary.main', textDecoration: 'underline' }
                              }}
                            >
                              {ctrl.riskNumber && (
                                <Typography
                                  variant='caption'
                                  color='primary.main'
                                  fontWeight={700}
                                  sx={{ fontFamily: 'monospace' }}
                                >
                                  {ctrl.riskNumber}
                                </Typography>
                              )}
                              <Typography
                                className='risk-title'
                                variant='body2'
                                fontWeight={500}
                                noWrap
                                sx={{ maxWidth: 200, transition: 'color 0.15s' }}
                              >
                                {ctrl.riskTitle || '—'}
                              </Typography>
                            </Box>
                          </Tooltip>
                        ) : (
                          <Typography variant='body2' color='text.disabled'>
                            —
                          </Typography>
                        )}
                      </TableCell>

                      {/* Control type */}
                      <TableCell sx={{ py: 2 }}>
                        {ctrlType ? (
                          <Box>
                            <Chip
                              label={ctrlType.englishName}
                              size='small'
                              variant='tonal'
                              color='primary'
                              sx={{ fontWeight: 600, fontSize: '0.72rem', mb: 0.25 }}
                            />
                            <Typography variant='caption' color='text.secondary' display='block'>
                              {ctrlType.arabicName}
                            </Typography>
                          </Box>
                        ) : (
                          <Typography variant='body2' color='text.disabled'>
                            —
                          </Typography>
                        )}
                      </TableCell>

                      {/* Responsible user */}
                      <TableCell sx={{ py: 2 }}>
                        {ctrl.responsibleUserName ? (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Avatar
                              sx={{
                                width: 28,
                                height: 28,
                                bgcolor: 'primary.main',
                                fontSize: '0.7rem',
                                fontWeight: 700
                              }}
                            >
                              {initials}
                            </Avatar>
                            <Box>
                              <Typography variant='body2' noWrap>
                                {ctrl.responsibleUserName}
                              </Typography>
                              {ctrl.responsibleDepartmentName && (
                                <Typography variant='caption' color='text.disabled' noWrap>
                                  {ctrl.responsibleDepartmentName}
                                </Typography>
                              )}
                            </Box>
                          </Box>
                        ) : (
                          <Typography variant='body2' color='text.disabled'>
                            —
                          </Typography>
                        )}
                      </TableCell>

                      {/* Due date */}
                      <TableCell sx={{ py: 2 }}>
                        {ctrl.dueDate ? (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                            <i className='ri-calendar-check-line' style={{ fontSize: 13, opacity: 0.5 }} />
                            <Typography variant='body2'>{new Date(ctrl.dueDate).toLocaleDateString()}</Typography>
                          </Box>
                        ) : (
                          <Typography variant='body2' color='text.disabled'>
                            —
                          </Typography>
                        )}
                      </TableCell>

                      {/* Verification status */}
                      <TableCell sx={{ py: 2 }}>
                        <Chip
                          icon={<span style={{ fontSize: 11, marginLeft: 4 }}>{verification.emoji}</span>}
                          label={verification.label}
                          color={verification.color}
                          variant='tonal'
                          size='small'
                          sx={{ fontWeight: 600, fontSize: '0.72rem' }}
                        />
                        {ctrl.verifiedAt && (
                          <Typography variant='caption' color='text.disabled' display='block' sx={{ mt: 0.25 }}>
                            {new Date(ctrl.verifiedAt).toLocaleDateString()}
                          </Typography>
                        )}
                      </TableCell>

                      {/* Actions */}
                      <TableCell align='center' sx={{ py: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                          {ctrl.riskRegisterId && (
                            <Tooltip title='View Risk' arrow>
                              <IconButton
                                size='small'
                                onClick={() =>
                                  router.push(
                                    getLocalizedUrl(`/apps/risk/${ctrl.riskRegisterId}/controls`, locale as Locale)
                                  )
                                }
                                sx={{ color: 'primary.main', '&:hover': { bgcolor: 'primary.lighter' } }}
                              >
                                <i className='ri-eye-line' style={{ fontSize: 16 }} />
                              </IconButton>
                            </Tooltip>
                          )}
                          <Tooltip title='Edit' arrow>
                            <IconButton
                              size='small'
                              onClick={() => {
                                setEditTarget(ctrl)
                                setModalOpen(true)
                              }}
                              sx={{ color: 'warning.main', '&:hover': { bgcolor: 'warning.lighter' } }}
                            >
                              <i className='ri-edit-line' style={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title='Delete' arrow>
                            <IconButton
                              size='small'
                              onClick={() => setDeleteTarget(ctrl)}
                              sx={{ color: 'error.main', '&:hover': { bgcolor: 'error.lighter' } }}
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
      <ControlModal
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
            message: `Control ${editTarget ? 'updated' : 'created'} successfully.`,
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
        jsaNumber={deleteTarget?.controlNumber ?? deleteTarget?.description?.slice(0, 30)}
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

export default ControlsListTable
