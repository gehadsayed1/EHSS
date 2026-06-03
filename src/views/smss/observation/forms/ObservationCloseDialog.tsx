'use client'

import { useState } from 'react'

import {
  Dialog, DialogContent, DialogTitle, Button, Box, Typography, Alert, CircularProgress, FormControl, FormHelperText
} from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'

import { closeObservationAction } from '@/server/actions/observationActions'
import { useObservationTranslations } from '@/hooks/useObservationTranslations'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'

interface Props {
  open: boolean
  setOpen: (open: boolean) => void
  observationId: string
  onSuccess?: () => void
}

const ObservationCloseDialog = ({ open, setOpen, observationId, onSuccess }: Props) => {
  const t = useObservationTranslations()

  const CloseSchema = v.object({
    signature: v.pipe(v.string(), v.minLength(1, t?.closeDialog?.signatureRequired ?? 'Signature is required'))
  })

  const [submitError, setSubmitError] = useState<string | null>(null)

  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ signature: string }>({
    resolver: valibotResolver(CloseSchema),
    defaultValues: { signature: '' }
  })

  const handleClose = () => { if (!isSubmitting) setOpen(false) }

  const onSubmit = async () => {
    setSubmitError(null)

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
          {t?.closeDialog?.signaturePrompt ?? 'Sign to confirm closure of this observation'}
        </Typography>

        <form onSubmit={handleSubmit(onSubmit)}>
          <Controller name='signature' control={control} render={({ field: { value, onChange } }) => (
            <FormControl error={!!errors.signature} fullWidth>
              <SignaturePadField value={value} onChange={onChange} label={t?.closeDialog?.dialogTitle ?? 'Signature'} />
              {errors.signature?.message && <FormHelperText>{errors.signature.message}</FormHelperText>}
            </FormControl>
          )} />

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 4 }}>
            <Button variant='outlined' onClick={handleClose} disabled={isSubmitting}
              sx={{ borderRadius: '10px', px: 4, py: 1.5, fontWeight: 600 }}>
              {t?.closeDialog?.cancel ?? 'Cancel'}
            </Button>
            <Button type='submit' variant='contained' color='info' disabled={isSubmitting}
              startIcon={isSubmitting ? <CircularProgress size={16} color='inherit' /> : <i className='ri-lock-line' />}
              sx={{ borderRadius: '10px', px: 4, py: 1.5, fontWeight: 600 }}>
              {isSubmitting ? (t?.closeDialog?.closing ?? 'Closing...') : (t?.closeDialog?.dialogTitle ?? 'Close')}
            </Button>
          </Box>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default ObservationCloseDialog
