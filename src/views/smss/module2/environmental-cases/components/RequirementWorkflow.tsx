'use client'

import { useEffect, useState } from 'react'
import {
  Card,
  CardContent,
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  CircularProgress,
  FormHelperText,
  Autocomplete,
  Chip,
  Alert
} from '@mui/material'
import { useTheme, alpha } from '@mui/material/styles'
import { CheckCircle, XCircle, User, Calendar, ShieldCheck, UserPlus } from 'lucide-react'
import { useParams } from 'next/navigation'

import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import RequirementStatusBadge from './RequirementStatusBadge'
import {
  completeRequirementAction,
  approveRequirementAction,
  rejectRequirementAction,
  assignRequirementAction
} from '@/server/actions/environmentalActions'
import type { RequirementType } from '@/services/operations-safety-services/environmental'
import { useToast } from '../../useToast'
import { useEnvironmentalTranslations } from '@/hooks/useEnvironmentalTranslations'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { useSession } from 'next-auth/react'
import type { User as UserType } from '@/services/usersService'
import type { Department } from '@/server/queries/lookupQueries'
import axiosInstance from '@/libs/axios'

type DialogMode = 'assign' | 'complete' | 'approve' | 'reject' | 'forceApprove' | null

interface RequirementWorkflowProps {
  requirement: RequirementType
  caseId: string
  ssrUsers?: UserType[]
  ssrDepartments?: Department[]
  onSuccess?: () => void
}

// ─── Field style ──────────────────────────────────────────────────────────────
const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    '& fieldset': { borderColor: 'divider', borderWidth: '1.5px' },
    '&:hover fieldset': { borderColor: 'primary.light' },
    '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' }
  },
  '& .MuiInputLabel-root': { fontSize: '0.875rem' },
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem' }
}

const RequirementWorkflow = ({
  requirement: req,
  caseId,
  ssrUsers = [],
  ssrDepartments = [],
  onSuccess
}: RequirementWorkflowProps) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const theme = useTheme()
  const { showToast, ToastElement } = useToast()
  const t = useEnvironmentalTranslations()
  const d = t.requirements.dialogs
  const labels = t.requirements.labels
  const errors = t.requirements.errors
  const { data: session, status: sessionStatus } = useSession()
  const currentUserId = session?.user?.id
  const sessionLoading = sessionStatus === 'loading'

  // ── Lookup data (SSR-seeded, CSR fallback) ────────────────────────────────
  const [users, setUsers] = useState<UserType[]>(ssrUsers)
  const [departments, setDepartments] = useState<Department[]>(ssrDepartments)
  const [lookupsLoading, setLookupsLoading] = useState(false)

  // CSR fallback: fetch lookups if SSR didn't provide them
  useEffect(() => {
    if (ssrUsers.length > 0) {
      setUsers(ssrUsers)
    } else {
      setLookupsLoading(true)
      axiosInstance
        .get('/Users/paged', { params: { Page: 1, PageSize: 500 } })
        .then(r => {
          const data = r.data
          setUsers(Array.isArray(data) ? data : (data?.items ?? data?.data ?? []))
        })
        .catch(() => {})
        .finally(() => setLookupsLoading(false))
    }
  }, [ssrUsers])

  useEffect(() => {
    if (ssrDepartments.length > 0) {
      setDepartments(ssrDepartments)
    } else {
      axiosInstance
        .get('/Departments/paged', { params: { Page: 1, PageSize: 500 } })
        .then(r => {
          const data = r.data
          setDepartments(Array.isArray(data) ? data : (data?.items ?? []))
        })
        .catch(() => {})
    }
  }, [ssrDepartments])

  // ── Dialog state ──────────────────────────────────────────────────────────
  const [dialogMode, setDialogMode] = useState<DialogMode>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  // Assign form state
  const [assignUserId, setAssignUserId] = useState<string | null>(req.assignedToUserId)
  const [assignDeptId, setAssignDeptId] = useState<string | null>(req.assignedToDepartmentId)
  const [assignDueDate, setAssignDueDate] = useState<string>(req.dueDate ? req.dueDate.split('T')[0] : '')

  // Complete form state
  const [signature, setSignature] = useState<string | null>(null)
  const [notes, setNotes] = useState('')

  // Reject form state
  const [rejectionReason, setRejectionReason] = useState('')
  const [rejectSignature, setRejectSignature] = useState<string | null>(null)

  // ── Status flags ──────────────────────────────────────────────────────────
  // Requirement status: 1=Open, 2=Completed, 3=Overdue, 4=Approved, 5=Rejected
  const isOpen = req.status === 1
  const isCompleted = req.status === 2
  const isOverdue = req.status === 3 || req.isOverdue
  const isApproved = req.status === 4
  const isRejected = req.status === 5

  // Complete is only allowed for the assigned user.
  // While session is loading, hide the button to avoid a flash.
  // If unassigned (assignedToUserId == null), anyone can complete.
  const isAssignedToCurrentUser =
    !sessionLoading && (req.assignedToUserId == null || req.assignedToUserId === currentUserId)

  const canAssign = isOpen || isOverdue || isRejected
  const canComplete = (isOpen || isOverdue) && isAssignedToCurrentUser
  const canApproveReject = isCompleted
  // Admin can force-approve a rejected requirement directly via POST /approve with isApproved:true
  const canForceApprove = isRejected

  const openDialog = (mode: DialogMode) => {
    setDialogMode(mode)
    setError('')
    if (mode === 'assign') {
      setAssignUserId(req.assignedToUserId)
      setAssignDeptId(req.assignedToDepartmentId)
      setAssignDueDate(req.dueDate ? req.dueDate.split('T')[0] : '')
    } else {
      setSignature(null)
      setNotes('')
      setRejectionReason('')
      setRejectSignature(null)
    }
  }

  const closeDialog = () => {
    if (!submitting) setDialogMode(null)
  }

  const handleConfirm = async () => {
    setError('')

    // ── Assign ──────────────────────────────────────────────────────────────
    if (dialogMode === 'assign') {
      setSubmitting(true)
      try {
        const result = await assignRequirementAction(req.id, caseId, {
          assignedToUserId: assignUserId ?? undefined,
          assignedToDepartmentId: assignDeptId ?? undefined,
          dueDate: assignDueDate ? new Date(assignDueDate).toISOString() : undefined
        })
        if (!result.success) {
          showToast(result.error || errors.completeFailed, 'error')
          return
        }
        closeDialog()
        onSuccess?.()
      } catch {
        showToast(errors.unexpectedError, 'error')
      } finally {
        setSubmitting(false)
      }
    }

    // ── Complete ─────────────────────────────────────────────────────────────
    if (dialogMode === 'complete') {
      if (!signature) {
        setError(labels.signatureRequired)
        return
      }
      setSubmitting(true)
      try {
        const result = await completeRequirementAction(req.id, caseId, {
          executorSignature: signature,
          notes: notes || null
        })
        if (!result.success) {
          showToast(result.error || errors.completeFailed, 'error')
          return
        }
        closeDialog()
        onSuccess?.()
      } catch {
        showToast(errors.unexpectedError, 'error')
      } finally {
        setSubmitting(false)
      }
    }

    // ── Force Approve (admin override for rejected requirements) ─────────────
    if (dialogMode === 'forceApprove') {
      if (!signature) {
        setError(labels.signatureRequired)
        return
      }
      setSubmitting(true)
      try {
        // Uses the same POST /approve endpoint with isApproved: true
        // The API accepts this on status=5 (Rejected) requirements
        const result = await approveRequirementAction(req.id, caseId, {
          approverSignature: signature,
          isApproved: true
        })
        if (!result.success) {
          showToast(result.error || errors.approveFailed, 'error')
          return
        }
        closeDialog()
        onSuccess?.()
      } catch {
        showToast(errors.unexpectedError, 'error')
      } finally {
        setSubmitting(false)
      }
    }

    // ── Approve ──────────────────────────────────────────────────────────────
    if (dialogMode === 'approve') {
      if (!signature) {
        setError(labels.signatureRequired)
        return
      }
      setSubmitting(true)
      try {
        const result = await approveRequirementAction(req.id, caseId, {
          approverSignature: signature,
          isApproved: true
        })
        if (!result.success) {
          showToast(result.error || errors.approveFailed, 'error')
          return
        }
        closeDialog()
        onSuccess?.()
      } catch {
        showToast(errors.unexpectedError, 'error')
      } finally {
        setSubmitting(false)
      }
    }

    // ── Reject ───────────────────────────────────────────────────────────────
    if (dialogMode === 'reject') {
      if (!rejectionReason.trim()) {
        setError(labels.rejectionRequired)
        return
      }
      if (!rejectSignature) {
        setError(labels.signatureRequired)
        return
      }
      setSubmitting(true)
      try {
        const result = await rejectRequirementAction(req.id, caseId, {
          approverSignature: rejectSignature,
          rejectionReason
        })
        if (!result.success) {
          showToast(result.error || errors.rejectFailed, 'error')
          return
        }
        closeDialog()
        onSuccess?.()
      } catch {
        showToast(errors.unexpectedError, 'error')
      } finally {
        setSubmitting(false)
      }
    }
  }

  const borderColor = isApproved
    ? theme.palette.success.main
    : isCompleted
      ? theme.palette.info.main
      : isRejected
        ? theme.palette.error.main
        : isOverdue
          ? theme.palette.warning.main
          : theme.palette.divider

  // Resolved assignee display
  const assigneeDisplay = isAr
    ? req.assignedToUserName || req.assignedToDepartmentName
    : req.assignedToUserName || req.assignedToDepartmentName

  // Autocomplete option helpers
  const selectedUser = users.find(u => u.id === assignUserId) ?? null
  const selectedDept = departments.find(d => d.id === assignDeptId) ?? null

  return (
    <>
      <Card
        elevation={0}
        sx={{
          borderLeft: `4px solid ${borderColor}`,
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: '12px',
          transition: 'box-shadow 0.2s',
          '&:hover': { boxShadow: theme.shadows[2] }
        }}
      >
        <CardContent sx={{ pb: '16px !important' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2 }}>
            {/* ── Left: info ─────────────────────────────────────────────── */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              {/* Requirement text — API field: "requirement" / "requirementAr" */}
              <Typography variant='subtitle2' fontWeight={700} sx={{ mb: 1 }}>
                {isAr ? req.requirementAr || req.requirement : req.requirement}
              </Typography>

              {/* Corrective action (from template, shown as context) */}
              {req.correctiveAction && (
                <Typography
                  variant='caption'
                  color='text.secondary'
                  sx={{ display: 'block', mb: 1, fontStyle: 'italic' }}
                >
                  {isAr ? req.correctiveActionAr || req.correctiveAction : req.correctiveAction}
                </Typography>
              )}

              {/* Assignee + due date row */}
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 1.5, alignItems: 'center' }}>
                {assigneeDisplay ? (
                  <Chip
                    icon={<User size={12} />}
                    label={assigneeDisplay}
                    size='small'
                    variant='outlined'
                    sx={{ fontSize: '0.72rem', height: 22, borderRadius: '6px' }}
                  />
                ) : (
                  <Chip
                    icon={<User size={12} />}
                    label={isAr ? 'غير مُسند' : 'Unassigned'}
                    size='small'
                    sx={{
                      fontSize: '0.72rem',
                      height: 22,
                      borderRadius: '6px',
                      bgcolor: 'warning.lighter',
                      color: 'warning.dark',
                      border: '1px solid',
                      borderColor: 'warning.light'
                    }}
                  />
                )}

                {req.dueDate && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Calendar size={12} style={{ opacity: 0.5 }} />
                    <Typography variant='caption' color='text.secondary'>
                      {new Date(req.dueDate).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </Typography>
                  </Box>
                )}
              </Box>

              {/* Status badge */}
              <RequirementStatusBadge status={req.status} size='small' />

              {/* Rejection reason — with re-action guidance */}
              {req.rejectionReason && (
                <Box
                  sx={{
                    mt: 1.5,
                    p: 1.5,
                    bgcolor: 'error.lighter',
                    borderRadius: '8px',
                    border: '1px solid',
                    borderColor: 'error.light'
                  }}
                >
                  <Typography variant='caption' color='error.dark' fontWeight={700} sx={{ display: 'block', mb: 0.5 }}>
                    {labels.rejectionReason} {req.rejectionReason}
                  </Typography>
                  {isRejected && (
                    <Typography variant='caption' color='error.main' sx={{ display: 'block', mt: 0.5 }}>
                      {isAr
                        ? '⚠ هذا المتطلب مرفوض — يمكن للمدير اعتماده مباشرة أو إعادة إسناده للتنفيذ'
                        : '⚠ This requirement was rejected — admin can force-approve it or re-assign for re-completion'}
                    </Typography>
                  )}
                </Box>
              )}

              {/* Completion notes */}
              {req.notes && (isCompleted || isApproved) && (
                <Box sx={{ mt: 1.5, p: 1.5, bgcolor: 'success.lighter', borderRadius: '8px' }}>
                  <Typography variant='caption' color='success.dark'>
                    {isAr ? req.notesAr || req.notes : req.notes}
                  </Typography>
                </Box>
              )}
            </Box>

            {/* ── Right: action buttons ───────────────────────────────────── */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, minWidth: 120, flexShrink: 0 }}>
              {/* Assign button — visible when open/overdue/rejected */}
              {canAssign && (
                <PermissionGate permission={PERMISSIONS.ENVIRONMENTAL.EDIT}>
                  <Button
                    variant='outlined'
                    color='primary'
                    size='small'
                    startIcon={<UserPlus size={14} />}
                    onClick={() => openDialog('assign')}
                    sx={{ borderRadius: '8px', fontWeight: 600, fontSize: '0.75rem', textTransform: 'none' }}
                  >
                    {isAr ? 'إسناد' : 'Assign'}
                  </Button>
                </PermissionGate>
              )}

              {/* Force Approve — admin override for rejected requirements */}
              {canForceApprove && (
                <PermissionGate permission={PERMISSIONS.ENVIRONMENTAL.EDIT}>
                  <Button
                    variant='contained'
                    color='success'
                    size='small'
                    startIcon={<ShieldCheck size={14} />}
                    onClick={() => openDialog('forceApprove')}
                    sx={{ borderRadius: '8px', fontWeight: 600, fontSize: '0.75rem', textTransform: 'none' }}
                  >
                    {isAr ? 'اعتماد إداري' : 'Force Approve'}
                  </Button>
                </PermissionGate>
              )}

              {/* Complete button — only for assigned user */}
              {canComplete && (
                <PermissionGate permission={PERMISSIONS.ENVIRONMENTAL.EDIT}>
                  <Button
                    variant='contained'
                    color='info'
                    size='small'
                    startIcon={<CheckCircle size={14} />}
                    onClick={() => openDialog('complete')}
                    sx={{ borderRadius: '8px', fontWeight: 600, fontSize: '0.75rem', textTransform: 'none' }}
                  >
                    {t.requirements.actions.complete}
                  </Button>
                </PermissionGate>
              )}

              {/* Approve / Reject — only when completed */}
              {canApproveReject && (
                <>
                  <PermissionGate permission={PERMISSIONS.ENVIRONMENTAL.EDIT}>
                    <Button
                      variant='contained'
                      color='success'
                      size='small'
                      startIcon={<ShieldCheck size={14} />}
                      onClick={() => openDialog('approve')}
                      sx={{ borderRadius: '8px', fontWeight: 600, fontSize: '0.75rem', textTransform: 'none' }}
                    >
                      {t.requirements.actions.approve}
                    </Button>
                  </PermissionGate>
                  <PermissionGate permission={PERMISSIONS.ENVIRONMENTAL.EDIT}>
                    <Button
                      variant='outlined'
                      color='error'
                      size='small'
                      startIcon={<XCircle size={14} />}
                      onClick={() => openDialog('reject')}
                      sx={{ borderRadius: '8px', fontWeight: 600, fontSize: '0.75rem', textTransform: 'none' }}
                    >
                      {t.requirements.actions.reject}
                    </Button>
                  </PermissionGate>
                </>
              )}

              {/* Approved state indicator */}
              {isApproved && (
                <Box sx={{ textAlign: 'center', color: 'success.main', pt: 0.5 }}>
                  <ShieldCheck size={26} />
                  <Typography variant='caption' display='block' fontWeight={700} color='success.dark'>
                    {t.requirements.status.approved}
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* ── Assign dialog ─────────────────────────────────────────────────── */}
      <Dialog open={dialogMode === 'assign'} onClose={closeDialog} fullWidth maxWidth='sm'>
        <DialogTitle sx={{ fontWeight: 700, bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <UserPlus size={20} style={{ color: theme.palette.primary.main }} />
            {isAr ? 'إسناد المتطلب' : 'Assign Requirement'}
          </Box>
        </DialogTitle>

        <DialogContent dividers sx={{ py: 3 }}>
          <Grid container spacing={3}>
            {/* User dropdown */}
            <Grid size={{ xs: 12 }}>
              <Autocomplete
                options={users}
                loading={lookupsLoading}
                value={selectedUser}
                onChange={(_, val) => {
                  setAssignUserId(val?.id ?? null)
                  if (val) setAssignDeptId(null) // clear dept when user selected
                }}
                getOptionLabel={u => (isAr ? u.fullNameAr || u.fullName : u.fullName)}
                renderOption={({ key, ...props }, u) => (
                  <Box component='li' key={u.id} {...props}>
                    <Box>
                      <Typography variant='body2' fontWeight={600}>
                        {isAr ? u.fullNameAr || u.fullName : u.fullName}
                      </Typography>
                      {u.departmentName && (
                        <Typography variant='caption' color='text.secondary'>
                          {isAr ? u.departmentNameAr || u.departmentName : u.departmentName}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                )}
                renderInput={params => (
                  <TextField
                    {...params}
                    label={isAr ? 'المستخدم المسؤول' : 'Assigned User'}
                    placeholder={isAr ? 'اختر مستخدماً...' : 'Select a user...'}
                    sx={fieldSx}
                  />
                )}
                clearOnEscape
              />
            </Grid>

            {/* Department dropdown */}
            <Grid size={{ xs: 12 }}>
              <Autocomplete
                options={departments}
                value={selectedDept}
                onChange={(_, val) => {
                  setAssignDeptId(val?.id ?? null)
                  if (val) setAssignUserId(null) // clear user when dept selected
                }}
                getOptionLabel={d => (isAr ? d.nameAr || d.name : d.name)}
                renderOption={({ key, ...props }, d) => (
                  <Box component='li' key={d.id} {...props}>
                    <Typography variant='body2'>{isAr ? d.nameAr || d.name : d.name}</Typography>
                  </Box>
                )}
                renderInput={params => (
                  <TextField
                    {...params}
                    label={isAr ? 'القسم المسؤول' : 'Assigned Department'}
                    placeholder={isAr ? 'اختر قسماً...' : 'Select a department...'}
                    sx={fieldSx}
                  />
                )}
                clearOnEscape
              />
            </Grid>

            {/* Due date */}
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                type='date'
                label={isAr ? 'تاريخ الاستحقاق' : 'Due Date'}
                value={assignDueDate}
                onChange={e => {
                  setAssignDueDate(e.target.value)
                  setError('')
                }}
                InputLabelProps={{ shrink: true }}
                inputProps={{ min: new Date().toISOString().split('T')[0] }}
                error={!!error}
                helperText={error || undefined}
                sx={fieldSx}
              />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button onClick={closeDialog} disabled={submitting} color='inherit'>
            {d.cancel}
          </Button>
          <Button
            onClick={handleConfirm}
            variant='contained'
            color='primary'
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={16} color='inherit' /> : <UserPlus size={16} />}
          >
            {submitting ? d.saving : isAr ? 'تأكيد الإسناد' : 'Confirm Assignment'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Complete dialog ───────────────────────────────────────────────── */}
      <Dialog open={dialogMode === 'complete'} onClose={closeDialog} fullWidth maxWidth='sm'>
        <DialogTitle sx={{ fontWeight: 700, bgcolor: alpha(theme.palette.info.main, 0.05) }}>
          {d.completeTitle}
        </DialogTitle>
        <DialogContent dividers sx={{ py: 3 }}>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12 }}>
              <Typography variant='subtitle2' sx={{ mb: 1, fontWeight: 700 }}>
                {d.notesEn}
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={3}
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder={d.notesPlaceholder}
                sx={fieldSx}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Typography variant='subtitle2' sx={{ mb: 1.5, fontWeight: 700, textAlign: 'center' }}>
                {d.signatureLabel}
              </Typography>
              <SignaturePadField
                value={signature ?? undefined}
                onChange={val => {
                  setSignature(val)
                  setError('')
                }}
              />
              {error && (
                <FormHelperText error sx={{ textAlign: 'center', mt: 1 }}>
                  {error}
                </FormHelperText>
              )}
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button onClick={closeDialog} disabled={submitting} color='inherit'>
            {d.cancel}
          </Button>
          <Button
            onClick={handleConfirm}
            variant='contained'
            color='info'
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={16} color='inherit' /> : undefined}
          >
            {submitting ? d.saving : d.confirmComplete}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Approve dialog ────────────────────────────────────────────────── */}
      <Dialog open={dialogMode === 'approve'} onClose={closeDialog} fullWidth maxWidth='sm'>
        <DialogTitle sx={{ fontWeight: 700, bgcolor: alpha(theme.palette.success.main, 0.05) }}>
          {d.approveTitle}
        </DialogTitle>
        <DialogContent dividers sx={{ py: 3 }}>
          <Typography variant='body2' color='text.secondary' sx={{ mb: 3, textAlign: 'center' }}>
            {d.approvePrompt}
          </Typography>
          <SignaturePadField
            value={signature ?? undefined}
            onChange={val => {
              setSignature(val)
              setError('')
            }}
          />
          {error && (
            <FormHelperText error sx={{ textAlign: 'center', mt: 1 }}>
              {error}
            </FormHelperText>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button onClick={closeDialog} disabled={submitting} color='inherit'>
            {d.cancel}
          </Button>
          <Button
            onClick={handleConfirm}
            variant='contained'
            color='success'
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={16} color='inherit' /> : undefined}
          >
            {submitting ? d.saving : t.requirements.actions.approve}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Force Approve dialog (admin override for rejected) ───────────── */}
      <Dialog open={dialogMode === 'forceApprove'} onClose={closeDialog} fullWidth maxWidth='sm'>
        <DialogTitle sx={{ fontWeight: 700, bgcolor: alpha(theme.palette.success.main, 0.05) }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <ShieldCheck size={20} style={{ color: theme.palette.success.main }} />
            {isAr ? 'اعتماد إداري للمتطلب المرفوض' : 'Admin Force-Approve Rejected Requirement'}
          </Box>
        </DialogTitle>
        <DialogContent dividers sx={{ py: 3 }}>
          <Alert severity='warning' sx={{ mb: 3, borderRadius: '10px' }}>
            <Typography variant='body2' fontWeight={600} sx={{ mb: 0.5 }}>
              {isAr ? 'تجاوز إداري' : 'Administrative Override'}
            </Typography>
            <Typography variant='body2'>
              {isAr
                ? 'سيتم اعتماد هذا المتطلب مباشرة بصلاحية المدير دون إعادة تنفيذه. هذا الإجراء لا يمكن التراجع عنه.'
                : 'This requirement will be approved directly by admin authority without re-completion. This action cannot be undone.'}
            </Typography>
          </Alert>
          {req.rejectionReason && (
            <Box sx={{ mb: 3, p: 1.5, bgcolor: 'error.lighter', borderRadius: '8px' }}>
              <Typography variant='caption' color='error.dark' fontWeight={600}>
                {isAr ? 'سبب الرفض السابق: ' : 'Previous rejection reason: '}
                {req.rejectionReason}
              </Typography>
            </Box>
          )}
          <Typography variant='subtitle2' sx={{ mb: 1.5, fontWeight: 700, textAlign: 'center' }}>
            {d.signatureLabel}
          </Typography>
          <SignaturePadField
            value={signature ?? undefined}
            onChange={val => {
              setSignature(val)
              setError('')
            }}
          />
          {error && (
            <FormHelperText error sx={{ textAlign: 'center', mt: 1 }}>
              {error}
            </FormHelperText>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button onClick={closeDialog} disabled={submitting} color='inherit'>
            {d.cancel}
          </Button>
          <Button
            onClick={handleConfirm}
            variant='contained'
            color='success'
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={16} color='inherit' /> : <ShieldCheck size={16} />}
          >
            {submitting ? d.saving : isAr ? 'تأكيد الاعتماد الإداري' : 'Confirm Force Approve'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Reject dialog ─────────────────────────────────────────────────── */}
      <Dialog open={dialogMode === 'reject'} onClose={closeDialog} fullWidth maxWidth='sm'>
        <DialogTitle sx={{ fontWeight: 700, bgcolor: alpha(theme.palette.error.main, 0.05) }}>
          {d.rejectTitle}
        </DialogTitle>
        <DialogContent dividers sx={{ py: 3 }}>
          <Typography variant='body2' color='text.secondary' sx={{ mb: 2 }}>
            {d.rejectPrompt}
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={4}
            label={d.rejectionReason}
            value={rejectionReason}
            onChange={e => {
              setRejectionReason(e.target.value)
              setError('')
            }}
            error={!!error && !rejectionReason.trim()}
            helperText={!rejectionReason.trim() ? error : undefined}
            sx={{ ...fieldSx, mb: 3 }}
          />
          <Typography variant='subtitle2' sx={{ mb: 1.5, fontWeight: 700, textAlign: 'center' }}>
            {d.signatureLabel}
          </Typography>
          <SignaturePadField
            value={rejectSignature ?? undefined}
            onChange={val => {
              setRejectSignature(val)
              setError('')
            }}
          />
          {error && rejectionReason.trim() && (
            <FormHelperText error sx={{ textAlign: 'center', mt: 1 }}>
              {error}
            </FormHelperText>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button onClick={closeDialog} disabled={submitting} color='inherit'>
            {d.cancel}
          </Button>
          <Button
            onClick={handleConfirm}
            variant='contained'
            color='error'
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={16} color='inherit' /> : undefined}
          >
            {submitting ? d.saving : t.requirements.actions.reject}
          </Button>
        </DialogActions>
      </Dialog>

      {ToastElement}
    </>
  )
}

export default RequirementWorkflow
