'use client'

import { useState } from 'react'

import {
  Dialog, DialogContent, DialogTitle, Button, Box, Typography, Alert, CircularProgress, FormControl, FormHelperText
} from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'

import { approveTaskAction } from '@/server/actions/taskActions'
import { useTaskTranslations } from '@/hooks/useTaskTranslations'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'

interface Props {
  open: boolean
  setOpen: (open: boolean) => void
  taskId: string
  onSuccess?: () => void
}

const TaskApproveDialog = ({ open, setOpen, taskId, onSuccess }: Props) => {
  const t = useTaskTranslations()

  const ApproveSchema = v.object({
    signature: v.pipe(v.string(), v.minLength(1, t?.approveDialog?.signatureRequired ?? 'Signature is required'))
  })

  const [submitError, setSubmitError] = useState<string | null>(null)

  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ signature: string }>({
    resolver: valibotResolver(ApproveSchema),
    defaultValues: { signature: '' }
  })

  const handleClose = () => { if (!isSubmitting) setOpen(false) }

  const onSubmit = async (data: { signature: string }) => {
    setSubmitError(null)

    try {
      const result = await approveTaskAction(taskId, { taskId, signature: data.signature })

      if (!result.success) {
        setSubmitError(result.error || (t?.approveDialog?.failed ?? 'Failed to approve task'))
        
return
      }

      onSuccess?.()
      handleClose()
    } catch {
      setSubmitError(t?.approveDialog?.failed ?? 'Failed to approve task')
    }
  }

  return (
    <Dialog fullWidth open={open} onClose={handleClose} maxWidth='sm'
      PaperProps={{ sx: { borderRadius: '16px', overflow: 'hidden' } }}>
      <DialogTitle sx={{ fontWeight: 700, textAlign: 'center', pt: 4, pb: 2 }}>
        {t?.approveDialog?.dialogTitle ?? 'Approve Task'}
      </DialogTitle>
      <DialogContent sx={{ p: 4 }}>
        {submitError && (
          <Alert severity='error' sx={{ mb: 3, borderRadius: '10px' }} onClose={() => setSubmitError(null)}>
            {submitError}
          </Alert>
        )}

        <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
          {t?.approveDialog?.signaturePrompt ?? 'Sign to approve this completed task'}
        </Typography>

        <form onSubmit={handleSubmit(onSubmit)}>
          <Controller name='signature' control={control} render={({ field: { value, onChange } }) => (
            <FormControl error={!!errors.signature} fullWidth>
              <SignaturePadField value={value} onChange={onChange} label={t?.approveDialog?.dialogTitle ?? 'Signature'} />
              {errors.signature?.message && <FormHelperText>{errors.signature.message}</FormHelperText>}
            </FormControl>
          )} />

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 4 }}>
            <Button variant='outlined' onClick={handleClose} disabled={isSubmitting}
              sx={{ borderRadius: '10px', px: 4, py: 1.5, fontWeight: 600 }}>
              {t?.approveDialog?.cancel ?? 'Cancel'}
            </Button>
            <Button type='submit' variant='contained' color='info' disabled={isSubmitting}
              startIcon={isSubmitting ? <CircularProgress size={16} color='inherit' /> : <i className='ri-check-double-line' />}
              sx={{ borderRadius: '10px', px: 4, py: 1.5, fontWeight: 600 }}>
              {isSubmitting ? (t?.approveDialog?.approving ?? 'Approving...') : (t?.approveDialog?.dialogTitle ?? 'Approve')}
            </Button>
          </Box>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default TaskApproveDialog
