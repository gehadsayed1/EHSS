'use client'

import { useState } from 'react'

import { useParams } from 'next/navigation'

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
  CircularProgress,
  FormHelperText,
  Chip
} from '@mui/material'
import { useTheme, alpha } from '@mui/material/styles'
import { User, UserCheck, CheckCircle } from 'lucide-react'
import { useSession } from 'next-auth/react'

import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import { acknowledgeWorkerAction } from '@/server/actions/workPermitActions'
import type { PermitWorker } from '@/services/operations-safety-services/workPermits'
import { useToast } from '../../useToast'
import { useWorkPermitTranslations } from '@/hooks/useWorkPermitTranslations'

interface WorkerWorkflowProps {
  worker: PermitWorker
  permitId: string
  onSuccess?: () => void
}

const WorkerWorkflow = ({ worker: w, permitId, onSuccess }: WorkerWorkflowProps) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const { data: session } = useSession()
  const userId = (session?.user as { id?: string } | undefined)?.id
  const isCurrentUser = userId === w.workerId
  const theme = useTheme()
  const { showToast, ToastElement } = useToast()
  const t = useWorkPermitTranslations()
  const d = t?.signDialog

  const [dialogOpen, setDialogOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [signature, setSignature] = useState<string | null>(null)

  const canAcknowledge = !w.isAcknowledged && isCurrentUser

  const openDialog = () => {
    setDialogOpen(true)
    setError('')
    setSignature(null)
  }

  const closeDialog = () => {
    if (!submitting) setDialogOpen(false)
  }

  const handleConfirm = async () => {
    if (!signature) {
      setError(d?.signatureRequired ?? 'Signature is required')

      return
    }

    setError('')
    setSubmitting(true)

    try {
      const result = await acknowledgeWorkerAction(permitId, w.workerId, signature)

      if (!result.success) {
        showToast(result.error || (d?.failed ?? 'Failed to acknowledge worker'), 'error')

        return
      }

      closeDialog()
      onSuccess?.()
    } catch {
      showToast(d?.failed ?? 'An unexpected error occurred', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const statusColor = w.isAcknowledged
    ? theme.palette.success.main
    : theme.palette.divider

  const statusLabel = w.isAcknowledged
    ? 'Acknowledged'
    : 'Pending'

  return (
    <>
      <Card
        elevation={0}
        sx={{
          borderLeft: `4px solid ${statusColor}`,
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: '12px',
          transition: 'all 0.2s',
          bgcolor: w.isAcknowledged ? alpha(theme.palette.success.light, 0.04) : 'background.paper',
          '&:hover': { boxShadow: theme.shadows[2] }
        }}
      >
        <CardContent sx={{ pb: '16px !important' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2 }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant='subtitle2' fontWeight={700} sx={{ mb: 1 }}>
                {w.workerName}
                {isCurrentUser && (
                  <Chip
                    label='You'
                    size='small'
                    color='primary'
                    variant='tonal'
                    sx={{ ml: 1, height: 18, fontSize: '0.62rem', fontWeight: 700, '& .MuiChip-label': { px: 0.75 } }}
                  />
                )}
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
                    color: statusColor,
                    fontWeight: 600
                  }}
                />
                {w.acknowledgedAt && (
                  <Typography variant='caption' color='text.secondary'>
                    {isAr ? 'تم الإقرار: ' : 'Acknowledged: '}
                    {new Date(w.acknowledgedAt).toLocaleDateString(isAr ? 'ar-EG' : 'en-US')}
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
                  onClick={openDialog}
                  sx={{ borderRadius: '8px', fontWeight: 600, fontSize: '0.75rem', textTransform: 'none' }}
                >
                  Acknowledge
                </Button>
              )}
              {w.isAcknowledged && (
                <Box sx={{ textAlign: 'center', color: 'success.main', pt: 0.5 }}>
                  <CheckCircle size={26} />
                  <Typography variant='caption' display='block' fontWeight={700} color='success.dark'>
                    Acknowledged
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onClose={closeDialog} fullWidth maxWidth='sm'>
        <DialogTitle sx={{ fontWeight: 700, bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
          {d?.title ?? 'Acknowledge'}
        </DialogTitle>
        <DialogContent dividers sx={{ py: 3 }}>
          <Typography variant='body2' color='text.secondary' sx={{ mb: 3, textAlign: 'center' }}>
            {d?.prompt ?? 'By signing, you acknowledge the permit and its safety requirements.'}
          </Typography>
          <Typography variant='subtitle2' sx={{ mb: 1.5, fontWeight: 700, textAlign: 'center' }}>
            {isAr ? 'التوقيع الرقمي' : 'Digital Signature'}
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
            {submitting ? (d?.submitting ?? 'Saving...') : (d?.confirm ?? 'Confirm')}
          </Button>
        </DialogActions>
      </Dialog>

      {ToastElement}
    </>
  )
}

export default WorkerWorkflow
