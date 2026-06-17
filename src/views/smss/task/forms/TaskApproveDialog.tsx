'use client'

import { useState } from 'react'

import { useParams } from 'next/navigation'

import {
  Dialog, DialogContent, DialogTitle, Button, Box, Typography, Alert, CircularProgress,
  FormControl, FormHelperText, TextField, ToggleButtonGroup, ToggleButton
} from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { approveTaskAction } from '@/server/actions/taskActions'
import { PERFORMANCE_RATING_CONFIG, PerformanceRating } from '@/server/queries/taskQueries'
import type { TaskListItemDTO } from '@/server/queries/taskQueries'
import { useTaskTranslations } from '@/hooks/useTaskTranslations'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'

interface Props {
  open: boolean
  setOpen: (open: boolean) => void
  taskId: string
  onSuccess?: (data?: TaskListItemDTO) => void
}

interface ApproveFormData {
  rating: PerformanceRating
  ratingNotes: string
  ratingNotesAr: string
  signature: string
}

const TaskApproveDialog = ({ open, setOpen, taskId, onSuccess }: Props) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const t = useTaskTranslations()

  const ApproveSchema = v.object({
    rating: v.number(),
    ratingNotes: v.string(),
    ratingNotesAr: v.string(),
    signature: v.pipe(v.string(), v.minLength(1, t?.approveDialog?.signatureRequired ?? 'Signature is required'))
  })

  const [submitError, setSubmitError] = useState<string | null>(null)

  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<ApproveFormData>({
    resolver: valibotResolver(ApproveSchema),
    defaultValues: { rating: PerformanceRating.Excellent, ratingNotes: '', ratingNotesAr: '', signature: '' }
  })

  const handleClose = () => { if (!isSubmitting) setOpen(false) }

  const onSubmit = async (data: ApproveFormData) => {
    setSubmitError(null)

    try {
      const result = await approveTaskAction(taskId, {
        taskId,
        signature: data.signature,
        rating: data.rating,
        ratingNotes: data.ratingNotes || null,
        ratingNotesAr: data.ratingNotesAr || null
      })

      if (!result.success) {
        setSubmitError(result.error || (t?.approveDialog?.failed ?? 'Failed to approve task'))

        return
      }

      onSuccess?.(result.data)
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

        <form onSubmit={handleSubmit(onSubmit)}>
          <Box sx={{ mb: 3 }}>
            <Typography variant='body2' color='text.secondary' sx={{ mb: 1.5 }}>
              {t?.approveDialog?.ratingLabel ?? 'Performance Rating'}
            </Typography>
            <Controller name='rating' control={control} render={({ field: { value, onChange } }) => (
              <ToggleButtonGroup
                value={value}
                exclusive
                onChange={(_, val) => val !== null && onChange(val)}
                sx={{ flexWrap: 'wrap', gap: 1, '& .MuiToggleButton-root': { borderRadius: '10px !important', border: '1px solid', px: 2, py: 1, textTransform: 'none' } }}>
                {Object.entries(PERFORMANCE_RATING_CONFIG).map(([key, cfg]) => {
                  const numKey = Number(key) as PerformanceRating

                  return (
                    <ToggleButton key={numKey} value={numKey} sx={{ '&.Mui-selected': { bgcolor: 'info.lighter', borderColor: 'info.main' } }}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant='body2' sx={{ lineHeight: 1.2 }}>{cfg.stars}</Typography>
                        <Typography variant='caption' color='text.secondary'>
                          {isAr ? cfg.labelAr : cfg.labelEn}
                        </Typography>
                      </Box>
                    </ToggleButton>
                  )
                })}
              </ToggleButtonGroup>
            )} />
          </Box>

          <Controller name='ratingNotes' control={control} render={({ field }) => (
            <FormControl fullWidth error={!!errors.ratingNotes} sx={{ mb: 2 }}>
              <TextField {...field} multiline rows={2} label={t?.approveDialog?.ratingNotesLabel ?? 'Rating Notes (English)'}
                placeholder={t?.approveDialog?.ratingNotesPlaceholder ?? 'Enter rating notes in English'} />
              {errors.ratingNotes?.message && <FormHelperText>{errors.ratingNotes.message}</FormHelperText>}
            </FormControl>
          )} />

          <Controller name='ratingNotesAr' control={control} render={({ field }) => (
            <FormControl fullWidth error={!!errors.ratingNotesAr} sx={{ mb: 3 }}>
              <TextField {...field} multiline rows={2} label={t?.approveDialog?.ratingNotesArLabel ?? 'Rating Notes (Arabic)'}
                placeholder={t?.approveDialog?.ratingNotesArPlaceholder ?? 'Enter rating notes in Arabic'} />
              {errors.ratingNotesAr?.message && <FormHelperText>{errors.ratingNotesAr.message}</FormHelperText>}
            </FormControl>
          )} />

          <Typography variant='body2' color='text.secondary' sx={{ mb: 1.5 }}>
            {t?.approveDialog?.signaturePrompt ?? 'Sign to approve this completed task'}
          </Typography>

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
            <PermissionGate permission={PERMISSIONS.TASKS.APPROVE}>
              <Button type='submit' variant='contained' color='info' disabled={isSubmitting}
                startIcon={isSubmitting ? <CircularProgress size={16} color='inherit' /> : <i className='ri-check-double-line' />}
                sx={{ borderRadius: '10px', px: 4, py: 1.5, fontWeight: 600 }}>
                {isSubmitting ? (t?.approveDialog?.approving ?? 'Approving...') : (t?.approveDialog?.dialogTitle ?? 'Approve')}
              </Button>
            </PermissionGate>
          </Box>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default TaskApproveDialog
