'use client'

import { useState } from 'react'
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
  Grid,
  CircularProgress,
  FormHelperText,
  Chip
} from '@mui/material'
import { useTheme, alpha } from '@mui/material/styles'
import { CheckCircle, User, UserCheck } from 'lucide-react'
import { useParams } from 'next/navigation'
import { useSession } from 'next-auth/react'

import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import {
  acknowledgeWorkerAction,
  completeWorkerAction
} from '@/server/actions/confinedSpaceActions'
import type { ConfinedSpaceWorker } from '@/services/operations-safety-services/confinedSpace'
import { useToast } from '../../useToast'
import { useConfinedSpaceTranslations } from '@/hooks/useConfinedSpaceTranslations'

type DialogMode = 'acknowledge' | 'complete' | null

interface WorkerWorkflowProps {
  worker: ConfinedSpaceWorker
  permitId: string
  onSuccess?: () => void
}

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

const WorkerWorkflow = ({ worker: w, permitId, onSuccess }: WorkerWorkflowProps) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const { data: session } = useSession()
  const user = session?.user as { roles?: string[] } | undefined
  const isAdmin = user?.roles?.includes('Admin') ?? false
  const theme = useTheme()
  const { showToast, ToastElement } = useToast()
  const t = useConfinedSpaceTranslations()
  const d = t?.workers?.dialogs
  const labels = t?.workers?.labels
  const errors = t?.workers?.errors

  const [dialogMode, setDialogMode] = useState<DialogMode>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [signature, setSignature] = useState<string | null>(null)

  const canAcknowledge = isAdmin || !w.hasAcknowledged
  const canComplete = isAdmin ? !w.hasCompleted : w.hasAcknowledged && !w.hasCompleted

  const openDialog = (mode: DialogMode) => {
    setDialogMode(mode)
    setError('')
    setSignature(null)
  }

  const closeDialog = () => {
    if (!submitting) setDialogMode(null)
  }

  const handleConfirm = async () => {
    if (!signature) {
      setError(labels?.signatureRequired ?? 'Signature is required')
      return
    }
    setError('')
    setSubmitting(true)
    try {
      if (dialogMode === 'acknowledge') {
        const result = await acknowledgeWorkerAction(permitId, {
          workerId: w.workerId,
          signature
        })
        if (!result.success) {
          showToast(result.error || (errors?.acknowledgeFailed ?? 'Failed to acknowledge worker'), 'error')
          return
        }
      } else if (dialogMode === 'complete') {
        const result = await completeWorkerAction(permitId, {
          workerId: w.workerId,
          signature
        })
        if (!result.success) {
          showToast(result.error || (errors?.completeFailed ?? 'Failed to complete worker'), 'error')
          return
        }
      }
      closeDialog()
      onSuccess?.()
    } catch {
      showToast(errors?.unexpectedError ?? 'An unexpected error occurred', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const statusColor = w.hasCompleted
    ? theme.palette.success.main
    : w.hasAcknowledged
      ? theme.palette.primary.main
      : theme.palette.divider

  const statusLabel = w.hasCompleted
    ? (t?.workers?.status?.completed ?? 'Completed')
    : w.hasAcknowledged
      ? (t?.workers?.status?.acknowledged ?? 'Acknowledged')
      : (t?.workers?.status?.assigned ?? 'Assigned')

  return (
    <>
      <Card
        elevation={0}
        sx={{
          borderLeft: `4px solid ${statusColor}`,
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: '12px',
          transition: 'box-shadow 0.2s',
          '&:hover': { boxShadow: theme.shadows[2] }
        }}
      >
        <CardContent sx={{ pb: '16px !important' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2 }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant='subtitle2' fontWeight={700} sx={{ mb: 1 }}>
                {isAr ? w.workerNameAr || w.workerName : w.workerName}
              </Typography>

              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 1.5, alignItems: 'center' }}>
                <Chip
                  icon={<User size={12} />}
                  label={statusLabel}
                  size='small'
                  variant='outlined'
                  sx={{
                    fontSize: '0.72rem',
                    height: 22,
                    borderRadius: '6px',
                    borderColor: statusColor,
                    color: statusColor
                  }}
                />
                {w.acknowledgedAt && (
                  <Typography variant='caption' color='text.secondary'>
                    {isAr ? 'تم الإقرار: ' : 'Acknowledged: '}
                    {new Date(w.acknowledgedAt).toLocaleDateString(isAr ? 'ar-EG' : 'en-US')}
                  </Typography>
                )}
                {w.completedAt && (
                  <Typography variant='caption' color='text.secondary'>
                    {isAr ? 'تم الإنجاز: ' : 'Completed: '}
                    {new Date(w.completedAt).toLocaleDateString(isAr ? 'ar-EG' : 'en-US')}
                  </Typography>
                )}
              </Box>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, minWidth: 120, flexShrink: 0 }}>
              {canAcknowledge && (
                <Button
                  variant='contained'
                  color='primary'
                  size='small'
                  startIcon={<UserCheck size={14} />}
                  onClick={() => openDialog('acknowledge')}
                  sx={{ borderRadius: '8px', fontWeight: 600, fontSize: '0.75rem', textTransform: 'none' }}
                >
                  {t?.workers?.actions?.acknowledge ?? 'Acknowledge'}
                </Button>
              )}
              {canComplete && (
                <Button
                  variant='contained'
                  color='success'
                  size='small'
                  startIcon={<CheckCircle size={14} />}
                  onClick={() => openDialog('complete')}
                  sx={{ borderRadius: '8px', fontWeight: 600, fontSize: '0.75rem', textTransform: 'none' }}
                >
                  {t?.workers?.actions?.complete ?? 'Complete'}
                </Button>
              )}
              {w.hasCompleted && (
                <Box sx={{ textAlign: 'center', color: 'success.main', pt: 0.5 }}>
                  <CheckCircle size={26} />
                  <Typography variant='caption' display='block' fontWeight={700} color='success.dark'>
                    {t?.workers?.status?.completed ?? 'Completed'}
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>
        </CardContent>
      </Card>

      <Dialog open={dialogMode === 'acknowledge'} onClose={closeDialog} fullWidth maxWidth='sm'>
        <DialogTitle sx={{ fontWeight: 700, bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
          {d?.acknowledgeTitle ?? 'Acknowledge Worker'}
        </DialogTitle>
        <DialogContent dividers sx={{ py: 3 }}>
          <Typography variant='body2' color='text.secondary' sx={{ mb: 3, textAlign: 'center' }}>
            {d?.acknowledgePrompt ?? 'By signing, you acknowledge the permit and its safety requirements.'}
          </Typography>
          <Typography variant='subtitle2' sx={{ mb: 1.5, fontWeight: 700, textAlign: 'center' }}>
            {d?.signatureLabel ?? 'Digital Signature'}
          </Typography>
          <SignaturePadField
            value={signature ?? undefined}
            onChange={val => { setSignature(val); setError('') }}
          />
          {error && (
            <FormHelperText error sx={{ textAlign: 'center', mt: 1 }}>
              {error}
            </FormHelperText>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button onClick={closeDialog} disabled={submitting} color='inherit'>
            {d?.cancel ?? 'Cancel'}
          </Button>
          <Button
            onClick={handleConfirm}
            variant='contained'
            color='primary'
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={16} color='inherit' /> : <UserCheck size={16} />}
          >
            {submitting ? (d?.saving ?? 'Saving...') : (d?.confirm ?? 'Confirm')}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={dialogMode === 'complete'} onClose={closeDialog} fullWidth maxWidth='sm'>
        <DialogTitle sx={{ fontWeight: 700, bgcolor: alpha(theme.palette.success.main, 0.05) }}>
          {d?.completeTitle ?? 'Complete Worker'}
        </DialogTitle>
        <DialogContent dividers sx={{ py: 3 }}>
          <Typography variant='body2' color='text.secondary' sx={{ mb: 3, textAlign: 'center' }}>
            {d?.completePrompt ?? 'By signing, you confirm completion of the assigned work.'}
          </Typography>
          <Typography variant='subtitle2' sx={{ mb: 1.5, fontWeight: 700, textAlign: 'center' }}>
            {d?.signatureLabel ?? 'Digital Signature'}
          </Typography>
          <SignaturePadField
            value={signature ?? undefined}
            onChange={val => { setSignature(val); setError('') }}
          />
          {error && (
            <FormHelperText error sx={{ textAlign: 'center', mt: 1 }}>
              {error}
            </FormHelperText>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button onClick={closeDialog} disabled={submitting} color='inherit'>
            {d?.cancel ?? 'Cancel'}
          </Button>
          <Button
            onClick={handleConfirm}
            variant='contained'
            color='success'
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={16} color='inherit' /> : <CheckCircle size={16} />}
          >
            {submitting ? (d?.saving ?? 'Saving...') : (d?.confirm ?? 'Confirm')}
          </Button>
        </DialogActions>
      </Dialog>

      {ToastElement}
    </>
  )
}

export default WorkerWorkflow
