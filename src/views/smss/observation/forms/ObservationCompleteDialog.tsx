'use client'

import { useState } from 'react'

import {
  Dialog, DialogContent, DialogTitle, Button, Box, Typography, Alert, CircularProgress
} from '@mui/material'
import { useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'

import { completeObservationAction } from '@/server/actions/observationActions'
import { useObservationTranslations } from '@/hooks/useObservationTranslations'
import CorrectiveActionCompleteForm from './CorrectiveActionCompleteForm'
import type { CorrectiveActionFormValues } from './CorrectiveActionCompleteForm'

interface Props {
  open: boolean
  setOpen: (open: boolean) => void
  observationId: string
  lang: string
  onSuccess?: () => void
}

const CompleteSchema = v.object({
  actionNote: v.optional(v.string()),
  actionSource: v.optional(v.string()),
  actionNumber: v.optional(v.string()),
  signature: v.pipe(v.string(), v.minLength(1, 'Signature is required'))
})

const ObservationCompleteDialog = ({ open, setOpen, observationId, lang, onSuccess }: Props) => {
  const t = useObservationTranslations()
  const [submitError, setSubmitError] = useState<string | null>(null)

  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<CorrectiveActionFormValues>({
    resolver: valibotResolver(CompleteSchema),
    defaultValues: { actionNote: '', actionSource: '', actionNumber: '', signature: '' }
  })

  const handleClose = () => { if (!isSubmitting) setOpen(false) }

  const onSubmit = async (data: CorrectiveActionFormValues) => {
    setSubmitError(null)

    try {
      const result = await completeObservationAction(observationId, {
        completionSignature: data.signature,
        actionNote: data.actionNote || null,
        actionSource: data.actionSource !== '' ? Number(data.actionSource) : null,
        actionNumber: data.actionNumber || null
      })

      if (!result.success) {
        setSubmitError(result.error || (t?.complete?.failed ?? 'Failed to complete observation'))

return
      }

      onSuccess?.()
      handleClose()
    } catch {
      setSubmitError(t?.complete?.failed ?? 'Failed to complete observation')
    }
  }

  return (
    <Dialog fullWidth open={open} onClose={handleClose} maxWidth='sm'
      PaperProps={{ sx: { borderRadius: '16px', overflow: 'hidden' } }}>
      <DialogTitle sx={{ fontWeight: 700, textAlign: 'center', pt: 4, pb: 2 }}>
        {t?.complete?.dialogTitle ?? 'Complete Corrective Action'}
      </DialogTitle>
      <DialogContent sx={{ p: 4 }}>
        {submitError && (
          <Alert severity='error' sx={{ mb: 3, borderRadius: '10px' }} onClose={() => setSubmitError(null)}>
            {submitError}
          </Alert>
        )}

        <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
          {t?.complete?.signaturePrompt ?? 'Sign to confirm completion of corrective action'}
        </Typography>

        <form onSubmit={handleSubmit(onSubmit)}>
          <CorrectiveActionCompleteForm
            control={control}
            errors={errors}
            lang={lang}
            t={t?.complete}
            isSubmitting={isSubmitting}
          />

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 4 }}>
            <Button variant='outlined' onClick={handleClose} disabled={isSubmitting}
              sx={{ borderRadius: '10px', px: 4, py: 1.5, fontWeight: 600 }}>
              {t?.complete?.cancel ?? 'Cancel'}
            </Button>
            <Button type='submit' variant='contained' color='success' disabled={isSubmitting}
              startIcon={isSubmitting ? <CircularProgress size={16} color='inherit' /> : <i className='ri-check-double-line' />}
              sx={{ borderRadius: '10px', px: 4, py: 1.5, fontWeight: 600 }}>
              {isSubmitting ? (t?.complete?.completing ?? 'Completing...') : (t?.complete?.dialogTitle ?? 'Complete')}
            </Button>
          </Box>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default ObservationCompleteDialog
