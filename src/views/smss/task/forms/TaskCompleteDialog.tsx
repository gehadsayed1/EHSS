'use client'

import { useState } from 'react'

import {
  Dialog, DialogContent, DialogTitle, Button, Box, Typography, Alert, CircularProgress, FormControl, FormHelperText
} from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { completeTaskAction } from '@/server/actions/taskActions'
import { useTaskTranslations } from '@/hooks/useTaskTranslations'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import type { TaskListItemDTO } from '@/server/queries/taskQueries'

interface Props {
  open: boolean
  setOpen: (open: boolean) => void
  taskId: string
  onSuccess?: (data?: TaskListItemDTO) => void
}

const TaskCompleteDialog = ({ open, setOpen, taskId, onSuccess }: Props) => {
  const t = useTaskTranslations()

  const CompleteSchema = v.object({
    signature: v.pipe(v.string(), v.minLength(1, t?.complete?.signatureRequired ?? 'Signature is required'))
  })

  const [submitError, setSubmitError] = useState<string | null>(null)

  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ signature: string }>({
    resolver: valibotResolver(CompleteSchema),
    defaultValues: { signature: '' }
  })

  const handleClose = () => { if (!isSubmitting) setOpen(false) }

  const onSubmit = async (data: { signature: string }) => {
    setSubmitError(null)

    try {
      const result = await completeTaskAction(taskId, { taskId, signature: data.signature })

      if (!result.success) {
        setSubmitError(result.error || (t?.complete?.failed ?? 'Failed to complete task'))

return
      }

      onSuccess?.(result.data)
      handleClose()
    } catch {
      setSubmitError(t?.complete?.failed ?? 'Failed to complete task')
    }
  }

  return (
    <Dialog fullWidth open={open} onClose={handleClose} maxWidth='sm'
      PaperProps={{ sx: { borderRadius: '16px', overflow: 'hidden' } }}>
      <DialogTitle sx={{ fontWeight: 700, textAlign: 'center', pt: 4, pb: 2 }}>
        {t?.complete?.dialogTitle ?? 'Complete Task'}
      </DialogTitle>
      <DialogContent sx={{ p: 4 }}>
        {submitError && (
          <Alert severity='error' sx={{ mb: 3, borderRadius: '10px' }} onClose={() => setSubmitError(null)}>
            {submitError}
          </Alert>
        )}

        <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
          {t?.complete?.signaturePrompt ?? 'Sign to confirm completion of this task'}
        </Typography>

        <form onSubmit={handleSubmit(onSubmit)}>
          <Controller name='signature' control={control} render={({ field: { value, onChange } }) => (
            <FormControl error={!!errors.signature} fullWidth>
              <SignaturePadField value={value} onChange={onChange} label={t?.complete?.dialogTitle ?? 'Signature'} />
              {errors.signature?.message && <FormHelperText>{errors.signature.message}</FormHelperText>}
            </FormControl>
          )} />

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 4 }}>
            <Button variant='outlined' onClick={handleClose} disabled={isSubmitting}
              sx={{ borderRadius: '10px', px: 4, py: 1.5, fontWeight: 600 }}>
              {t?.complete?.cancel ?? 'Cancel'}
            </Button>
            <PermissionGate permission={PERMISSIONS.TASKS.COMPLETE}>
              <Button type='submit' variant='contained' color='success' disabled={isSubmitting}
                startIcon={isSubmitting ? <CircularProgress size={16} color='inherit' /> : <i className='ri-check-double-line' />}
                sx={{ borderRadius: '10px', px: 4, py: 1.5, fontWeight: 600 }}>
                {isSubmitting ? (t?.complete?.completing ?? 'Completing...') : (t?.complete?.dialogTitle ?? 'Complete')}
              </Button>
            </PermissionGate>
          </Box>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default TaskCompleteDialog
