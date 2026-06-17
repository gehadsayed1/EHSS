import { useState, useEffect } from 'react'

import {
  Typography,
  Box,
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
  Dialog,
  Snackbar,
  Alert,
  CircularProgress
} from '@mui/material'

import type { RiskDataType } from '@/services/riskService'
import { getUsers, type User } from '@/services/usersService'
import { getDepartments } from '@/services/departmentService'
import { getRiskControls, type RiskControlResponse } from '@/services/riskControlsService'
import { getControlTypeName } from '@/constants/controlTypes'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import { useLocale } from '@/app/[lang]/(modules)/risk-management/_context/LocaleContext'
import { useRiskDetail } from '../RiskDetailContext'
import ControlModal from '../../controls/ControlModal'
import ControlDetailsDialog from './ControlDetailsDialog'
import VerifyControlButton from './VerifyControlButton'
import { deleteControlAction } from '@/server/actions/controlActions'
import type { ControlItem } from '@/services/controlService'

type Props = { risk: RiskDataType }

const ControlsSection = ({ risk }: Props) => {
  const t = useRiskTranslations()
  const c = t?.controls
  const locale = useLocale()
  const isAr = locale === 'ar'
  const localeName = (s: string | null | undefined) => s ?? null

  const { departments: ctxDepartments, users: ctxUsers } = useRiskDetail()
  const [showForm, setShowForm] = useState(false)
  const [showDetailsDialog, setShowDetailsDialog] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [selectedControl, setSelectedControl] = useState<any>(null)
  const [editControl, setEditControl] = useState<any>(null)
  const [deleteTarget, setDeleteTarget] = useState<any>(null)
  const [deleting, setDeleting] = useState(false)
  const [users, setUsers] = useState<User[]>(ctxUsers)
  const [departments, setDepartments] = useState<{ id: string; name: string }[]>(ctxDepartments)
  const [controls, setControls] = useState<RiskControlResponse[]>([])
  const [loading, setLoading] = useState(true)

  const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  // Keep local state in sync if context lookups load after mount
  useEffect(() => {
    if (ctxUsers.length > 0) setUsers(ctxUsers)
  }, [ctxUsers])
  useEffect(() => {
    if (ctxDepartments.length > 0) setDepartments(ctxDepartments)
  }, [ctxDepartments])

  useEffect(() => {
    if (!risk.id) return
    getRiskControls(risk.id)
      .then(data => setControls(data || []))
      .catch(() => setControls([]))
      .finally(() => setLoading(false))
  }, [risk.id])

  const getUserName = (id: string) => {
    const u = users.find(u => u.id === id)

    if (u) return isAr ? u.fullNameAr || u.fullName : u.fullName
    
return ''
  }

  const getDepartmentName = (id: string) => {
    const d = departments.find(d => d.id === id)

    if (d) return isAr ? (d as any).nameAr || d.name : d.name
    
return ''
  }

  const refreshControls = () =>
    getRiskControls(risk.id)
      .then(data => setControls(data || []))
      .catch(() => {})

  const handleDeleteControl = async (control: any) => {
    setDeleteTarget(control)
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setDeleting(true)

    try {
      const result = await deleteControlAction(deleteTarget.id)

      if (!result.success) throw new Error(result.error ?? 'Failed to delete control')
      setDeleteTarget(null)
      refreshControls()
    } catch {
      setToast({ open: true, message: c?.delete?.failed ?? 'Failed to delete control.', severity: 'error' })
    } finally {
      setDeleting(false)
    }
  }

  const handleVerifySuccess = (controlId: string, newStatus: number) => {
    setControls(prev => prev.map(ctrl => (ctrl.id === controlId ? { ...ctrl, verificationStatus: newStatus } : ctrl)))
    setToast({ open: true, message: c?.snackbar?.verificationUpdated ?? '...', severity: 'success' })
    refreshControls()
  }

  const handleVerifyError = (msg: string) => setToast({ open: true, message: msg, severity: 'error' })

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
        <Typography>{c?.loading}</Typography>
      </Box>
    )
  }

  const colSx = { fontWeight: 600, fontSize: '0.875rem', py: 2 }

  return (
    <Box>
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          mb: 3,
          pb: 2,
          borderBottom: '1.5px solid',
          borderColor: 'divider'
        }}
      >
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: '14px',
            background: `linear-gradient(135deg, var(--mui-palette-primary-light), var(--mui-palette-primary-dark))`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: `0 4px 12px rgba(var(--mui-palette-primary-mainChannel) / 0.35)`
          }}
        >
          <i className='ri-shield-check-line' style={{ fontSize: 18, color: 'white' }} />
        </Box>
        <Box>
          <Typography variant='h6' fontWeight={700} color='text.primary' sx={{ lineHeight: 1.2 }}>
            {c?.title}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.25 }}>
            {controls.length}{' '}
            {controls.length === 1 ? (c?.title ?? 'control measure') : (c?.title ?? 'control measures')}
          </Typography>
        </Box>
        <Chip
          label={controls.length}
          size='small'
          color='primary'
          variant='outlined'
          sx={{ ml: 'auto', height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
        />
      </Box>

      {/* Action buttons */}
      <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
        <Button
          variant='contained'
          startIcon={<i className='ri-add-line' style={{ fontSize: 16 }} />}
          onClick={() => setShowForm(true)}
          sx={{ textTransform: 'none', fontWeight: 600, px: 2, py: 0.75, borderRadius: '6px' }}
        >
          {c?.createControl}
        </Button>
        <Tooltip title={t?.common?.refresh}>
          <IconButton size='small' sx={{ color: 'text.secondary', borderRadius: '6px' }} onClick={refreshControls}>
            <i className='ri-refresh-line' />
          </IconButton>
        </Tooltip>
        <Tooltip title={t?.common?.export}>
          <IconButton size='small' sx={{ color: 'text.secondary', borderRadius: '6px' }}>
            <i className='ri-download-line' />
          </IconButton>
        </Tooltip>
      </Box>

      {controls.length > 0 ? (
        <Box sx={{ overflowX: 'auto' }}>
          <TableContainer
            component={Paper}
            elevation={0}
            sx={{ border: '1.5px solid', borderColor: 'grey.300', borderRadius: '14px', overflow: 'auto' }}
          >
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'action.hover' }}>
                  <TableCell sx={colSx}>{c?.columns?.controlNumber}</TableCell>
                  <TableCell sx={colSx}>{c?.columns?.controlType}</TableCell>
                  <TableCell sx={{ ...colSx, width: 200, maxWidth: 200 }}>{c?.columns?.description}</TableCell>
                  <TableCell sx={colSx}>{c?.columns?.responsibleUser}</TableCell>
                  <TableCell sx={colSx}>{c?.columns?.responsibleDepartment}</TableCell>
                  <TableCell sx={colSx}>{c?.columns?.startDate}</TableCell>
                  <TableCell sx={colSx}>{c?.columns?.dueDate}</TableCell>
                  <TableCell sx={colSx}>{c?.columns?.verificationStatus}</TableCell>
                  <TableCell sx={colSx} align='center'>
                    {c?.columns?.actions}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {controls.map((control: any, index: number) => {
                  return (
                    <TableRow
                      key={control.id || index}
                      sx={{ '&:hover': { bgcolor: 'action.hover' }, '&:last-child td': { border: 0 } }}
                    >
                      <TableCell sx={{ py: 2.5 }}>
                        <Typography variant='body2' fontWeight={600} sx={{ fontSize: '0.82rem' }}>
                          {control.controlNumber || `CTL-${index + 1}`}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ py: 2.5 }}>
                        <Chip
                          label={getControlTypeName(control.controlType, isAr ? 'ar' : 'en')}
                          size='small'
                          sx={{
                            bgcolor: 'var(--mui-palette-primary-lighter)',
                            color: 'primary.main',
                            fontWeight: 600,
                            fontSize: '0.75rem',
                            height: 24,
                            borderRadius: '6px'
                          }}
                        />
                      </TableCell>
                      <TableCell sx={{ py: 2.5, maxWidth: 200, overflow: 'hidden' }}>
                        <Box>
                          <Tooltip title={control.description || ''} arrow placement='top-start'>
                            <Typography
                              variant='body2'
                              fontWeight={500}
                              sx={{
                                mb: 0.25,
                                fontSize: '0.82rem',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                display: 'block'
                              }}
                            >
                              {control.description}
                            </Typography>
                          </Tooltip>
                          {control.descriptionAr && (
                            <Tooltip title={control.descriptionAr} arrow placement='bottom-start'>
                              <Typography
                                variant='caption'
                                color='text.secondary'
                                sx={{
                                  lineHeight: 1.3,
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                  display: 'block'
                                }}
                              >
                                {control.descriptionAr}
                              </Typography>
                            </Tooltip>
                          )}
                        </Box>
                      </TableCell>
                      <TableCell sx={{ py: 2.5 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Box
                            sx={{
                              width: 28,
                              height: 28,
                              borderRadius: '50%',
                              background:
                                'linear-gradient(135deg, var(--mui-palette-primary-main), var(--mui-palette-primary-dark))',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0
                            }}
                          >
                            <Typography sx={{ color: '#fff', fontSize: '0.6rem', fontWeight: 700, lineHeight: 1 }}>
                              {(localeName(control.responsibleUserName) || getUserName(control.responsibleUserId))
                                ?.charAt(0)
                                ?.toUpperCase() || '?'}
                            </Typography>
                          </Box>
                          <Typography variant='body2' sx={{ fontSize: '0.82rem' }}>
                            {localeName(control.responsibleUserName) || getUserName(control.responsibleUserId)}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ py: 2.5 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <i
                            className='ri-building-line'
                            style={{ color: 'var(--mui-palette-text-disabled)', fontSize: '14px' }}
                          />
                          <Typography variant='body2' sx={{ fontSize: '0.82rem' }}>
                            {localeName(control.responsibleDepartmentName) ||
                              getDepartmentName(control.responsibleDepartmentId)}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ py: 2.5 }}>
                        {control.startDate && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <i
                              className='ri-calendar-line'
                              style={{ color: 'var(--mui-palette-text-disabled)', fontSize: '14px' }}
                            />
                            <Typography variant='body2' sx={{ fontSize: '0.82rem' }}>
                              {new Date(control.startDate).toLocaleDateString()}
                            </Typography>
                          </Box>
                        )}
                      </TableCell>
                      <TableCell sx={{ py: 2.5 }}>
                        {control.dueDate && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <i
                              className='ri-calendar-check-line'
                              style={{ color: 'var(--mui-palette-text-disabled)', fontSize: '14px' }}
                            />
                            <Typography variant='body2' sx={{ fontSize: '0.82rem' }}>
                              {new Date(control.dueDate).toLocaleDateString()}
                            </Typography>
                          </Box>
                        )}
                      </TableCell>
                      <TableCell sx={{ py: 2.5 }}>
                        {/* Step-wise verification — same logic as ControlsListTable */}
                        {(() => {
                          const status = control.verificationStatus ?? 0

                          const hasMethod = !!(
                            control.verificationMethod?.trim() || control.verificationMethodAr?.trim()
                          )

                          const vt = t?.controls?.verification ?? {}

                          if (status === 2) {
                            return (
                              <Box>
                                <Tooltip
                                  title={control.verifiedAt ? new Date(control.verifiedAt).toLocaleDateString() : ''}
                                  arrow
                                >
                                  <Chip
                                    icon={
                                      <i className='ri-checkbox-circle-fill' style={{ fontSize: 13, marginLeft: 4 }} />
                                    }
                                    label={vt?.verified ?? 'Verified'}
                                    color='success'
                                    variant='tonal'
                                    size='small'
                                    sx={{ fontWeight: 700, fontSize: '0.72rem', cursor: 'default' }}
                                  />
                                </Tooltip>
                                {control.verifiedAt && (
                                  <Typography variant='caption' color='text.disabled' display='block' sx={{ mt: 0.5 }}>
                                    {new Date(control.verifiedAt).toLocaleDateString()}
                                  </Typography>
                                )}
                              </Box>
                            )
                          }

                          return (
                            <VerifyControlButton
                              controlId={control.id}
                              currentStatus={status}
                              hasMethod={hasMethod}
                              onSuccess={handleVerifySuccess}
                              onError={handleVerifyError}
                            />
                          )
                        })()}
                      </TableCell>
                      <TableCell sx={{ py: 2, width: 280 }} align='center'>
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 1 }}>
                          <Tooltip title={t?.common?.view}>
                            <Button
                              variant='outlined'
                              size='small'
                              startIcon={<i className='ri-eye-line' style={{ fontSize: 13 }} />}
                              onClick={() => {
                                setSelectedControl(control)
                                setShowDetailsDialog(true)
                              }}
                              sx={{
                                textTransform: 'none',
                                fontSize: '0.72rem',
                                fontWeight: 600,
                                width: 90,
                                height: 32,
                                px: 0,
                                borderColor: 'primary.main',
                                color: 'primary.main',
                                borderRadius: '6px',
                                '&:hover': { borderColor: 'primary.dark', bgcolor: 'primary.lighter' }
                              }}
                            >
                              {t?.common?.view}
                            </Button>
                          </Tooltip>
                          <Tooltip title={t?.common?.edit}>
                            <Button
                              variant='outlined'
                              size='small'
                              startIcon={<i className='ri-edit-line' style={{ fontSize: 13 }} />}
                              onClick={() => {
                                setEditControl(control)
                                setShowEditModal(true)
                              }}
                              sx={{
                                textTransform: 'none',
                                fontSize: '0.72rem',
                                fontWeight: 600,
                                width: 90,
                                height: 32,
                                px: 0,
                                borderColor: 'warning.main',
                                color: 'warning.main',
                                borderRadius: '6px',
                                '&:hover': { borderColor: 'warning.dark', bgcolor: 'warning.lighter' }
                              }}
                            >
                              {t?.common?.edit}
                            </Button>
                          </Tooltip>
                          <Tooltip title={t?.common?.delete}>
                            <Button
                              variant='outlined'
                              size='small'
                              startIcon={<i className='ri-delete-bin-line' style={{ fontSize: 13 }} />}
                              onClick={() => handleDeleteControl(control)}
                              sx={{
                                textTransform: 'none',
                                fontSize: '0.72rem',
                                fontWeight: 600,
                                width: 90,
                                height: 32,
                                px: 0,
                                borderColor: 'error.main',
                                color: 'error.main',
                                borderRadius: '6px',
                                '&:hover': { borderColor: 'error.dark', bgcolor: 'error.lighter' }
                              }}
                            >
                              {t?.common?.delete}
                            </Button>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      ) : (
        <Box
          sx={{
            textAlign: 'center',
            py: 8,
            border: '2px dashed',
            borderColor: 'divider',
            borderRadius: '14px',
            bgcolor: 'action.hover'
          }}
        >
          <Box sx={{ mb: 2 }}>
            <i className='ri-shield-check-line' style={{ fontSize: 48, color: 'var(--mui-palette-text-disabled)' }} />
          </Box>
          <Typography variant='h6' color='text.secondary' sx={{ mb: 1 }}>
            {c?.empty?.title}
          </Typography>
          <Typography variant='body2' color='text.disabled' sx={{ mb: 3 }}>
            {c?.empty?.message}
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
            <Button
              variant='outlined'
              size='small'
              startIcon={<i className='ri-add-line' />}
              onClick={() => setShowForm(true)}
              sx={{ borderRadius: '6px' }}
            >
              {c?.addControl}
            </Button>
            <Button
              variant='text'
              size='small'
              startIcon={<i className='ri-refresh-line' />}
              onClick={refreshControls}
              sx={{ borderRadius: '6px' }}
            >
              {t?.common?.refresh}
            </Button>
          </Box>
        </Box>
      )}

      <ControlModal
        open={showForm}
        lockedRisk={{ id: risk.id, riskNumber: risk.riskNumber, title: risk.title, titleAr: risk.titleAr }}
        ssrUsers={users}
        ssrDepartments={departments}
        onClose={() => setShowForm(false)}
        onSuccess={async (_item: ControlItem) => {
          setShowForm(false)
          await refreshControls()
        }}
      />

      {/* Edit Control modal — opened directly from table row */}
      <ControlModal
        open={showEditModal}
        lockedRisk={{ id: risk.id, riskNumber: risk.riskNumber, title: risk.title, titleAr: risk.titleAr }}
        editItem={editControl as ControlItem}
        ssrUsers={users}
        ssrDepartments={departments}
        onClose={() => {
          setShowEditModal(false)
          setEditControl(null)
        }}
        onSuccess={async (_item: ControlItem) => {
          setShowEditModal(false)
          setEditControl(null)
          await refreshControls()
        }}
      />

      {/* Delete Confirmation */}
      <Dialog
        open={!!deleteTarget}
        onClose={() => !deleting && setDeleteTarget(null)}
        maxWidth='xs'
        fullWidth
        PaperProps={{ sx: { borderRadius: '14px' } }}
      >
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: '14px',
              bgcolor: 'error.lighter',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 2
            }}
          >
            <i className='ri-delete-bin-line' style={{ fontSize: 26, color: 'var(--mui-palette-error-main)' }} />
          </Box>
          <Typography variant='h6' fontWeight={700} gutterBottom>
            {t?.common?.confirmDeleteTitle ?? 'Delete Control?'}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ lineHeight: 1.7, mb: 3 }}>
            {t?.common?.confirmDeleteMessage ?? 'This action cannot be undone.'}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'center' }}>
            <Button
              variant='outlined'
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
              sx={{ textTransform: 'none', borderRadius: '6px', minWidth: 100 }}
            >
              {t?.common?.cancel}
            </Button>
            <Button
              variant='contained'
              color='error'
              onClick={handleDeleteConfirm}
              disabled={deleting}
              startIcon={
                deleting ? (
                  <CircularProgress size={14} color='inherit' />
                ) : (
                  <i className='ri-delete-bin-line' style={{ fontSize: 14 }} />
                )
              }
              sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '6px', minWidth: 100 }}
            >
              {deleting ? (t?.common?.deleting ?? 'Deleting…') : t?.common?.delete}
            </Button>
          </Box>
        </Box>
      </Dialog>

      <ControlDetailsDialog
        open={showDetailsDialog}
        onClose={() => {
          setShowDetailsDialog(false)
          setSelectedControl(null)
        }}
        control={selectedControl}
        riskId={risk.id}
        riskNumber={risk.riskNumber}
        riskTitle={risk.title}
        riskTitleAr={risk.titleAr}
        ssrUsers={users}
        ssrDepartments={departments}
        onControlDeleted={refreshControls}
        onControlAdded={refreshControls}
        onControlUpdated={async () => {
          await refreshControls()
        }}
      />

      <Snackbar
        open={toast.open}
        autoHideDuration={3500}
        onClose={() => setToast(p => ({ ...p, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={toast.severity}
          variant='filled'
          onClose={() => setToast(p => ({ ...p, open: false }))}
          sx={{ width: '100%' }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default ControlsSection
