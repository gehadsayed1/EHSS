'use client'

import { useState } from 'react'

import {
  Dialog, DialogContent, DialogTitle, Button, Box, Typography, Alert, CircularProgress
} from '@mui/material'

import { closeObservationAction } from '@/server/actions/observationActions'
import { useObservationTranslations } from '@/hooks/useObservationTranslations'

interface Props {
  open: boolean
  setOpen: (open: boolean) => void
  observationId: string
  onSuccess?: () => void
}

const ObservationCloseDialog = ({ open, setOpen, observationId, onSuccess }: Props) => {
  const t = useObservationTranslations()

  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleClose = () => { if (!submitting) setOpen(false) }

  const onSubmit = async () => {
    setSubmitError(null)
    setSubmitting(true)

    try {
      const result = await closeObservationAction(observationId)

      if (!result.success) {
        setSubmitError(result.error || (t?.closeDialog?.failed ?? 'Failed to close observation'))

return
      }

      onSuccess?.()
      handleClose()
    } catch {
      setSubmitError(t?.closeDialog?.failed ?? 'Failed to close observation')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog fullWidth open={open} onClose={handleClose} maxWidth='sm'
      PaperProps={{ sx: { borderRadius: '16px', overflow: 'hidden' } }}>
      <DialogTitle sx={{ fontWeight: 700, textAlign: 'center', pt: 4, pb: 2 }}>
        {t?.closeDialog?.dialogTitle ?? 'Close Observation'}
      </DialogTitle>
      <DialogContent sx={{ p: 4 }}>
        {submitError && (
          <Alert severity='error' sx={{ mb: 3, borderRadius: '10px' }} onClose={() => setSubmitError(null)}>
            {submitError}
          </Alert>
        )}

        <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
          {t?.closeDialog?.signaturePrompt ?? 'Are you sure you want to close this observation?'}
        </Typography>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 4 }}>
          <Button variant='outlined' onClick={handleClose} disabled={submitting}
            sx={{ borderRadius: '10px', px: 4, py: 1.5, fontWeight: 600 }}>
            {t?.closeDialog?.cancel ?? 'Cancel'}
          </Button>
          <Button variant='contained' color='info' onClick={onSubmit} disabled={submitting}
            startIcon={submitting ? <CircularProgress size={16} color='inherit' /> : <i className='ri-lock-line' />}
            sx={{ borderRadius: '10px', px: 4, py: 1.5, fontWeight: 600 }}>
            {submitting ? (t?.closeDialog?.closing ?? 'Closing...') : (t?.closeDialog?.dialogTitle ?? 'Close')}
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  )
}

export default ObservationCloseDialog
