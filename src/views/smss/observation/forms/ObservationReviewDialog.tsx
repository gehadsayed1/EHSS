'use client'

import { useState } from 'react'

import { useParams } from 'next/navigation'

import {
  Dialog, DialogContent, DialogTitle, Grid, TextField, Button, Box,
  Autocomplete, Typography, Alert, CircularProgress, FormControl, FormHelperText, RadioGroup, FormControlLabel, Radio
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'

import { reviewObservationAction } from '@/server/actions/observationActions'
import { OBSERVATION_URGENCY_LABELS } from '../constants/observationConstants'
import { useObservationTranslations } from '@/hooks/useObservationTranslations'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import type { User } from '@/services/usersService'
import type { Department } from '@/server/queries/lookupQueries'
import type { ObservationListItemDTO } from '@/server/queries/observationQueries'

type ReviewFormValues = {
  urgency: number
  assignedToUserId: string
  assignedToDepartmentId: string
  dueDate: string
  correctiveAction: string
  correctiveActionAr: string
  reviewerNotes: string
  isApproved: boolean
  rejectionReason: string
  signature: string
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

interface Props {
  open: boolean
  setOpen: (open: boolean) => void
  observation: ObservationListItemDTO
  ssrUsers?: User[]
  ssrDepartments?: Department[]
  onSuccess?: () => void
}

const ObservationReviewDialog = ({ open, setOpen, observation, ssrUsers = [], ssrDepartments = [], onSuccess }: Props) => {
  const { lang } = useParams() as { lang: 'ar' | 'en' }
  const isAr = lang === 'ar'
  const t = useObservationTranslations()
  const val = t?.validation

  const ReviewSchema = v.object({
    urgency: v.pipe(v.number()),
    assignedToUserId: v.pipe(v.string(), v.minLength(1, val?.assignedToRequired ?? 'Assignee is required')),
    assignedToDepartmentId: v.pipe(v.string()),
    dueDate: v.pipe(v.string()),
    correctiveAction: v.pipe(v.string(), v.minLength(1, val?.correctiveActionRequired ?? 'Corrective action is required')),
    correctiveActionAr: v.pipe(v.string()),
    reviewerNotes: v.pipe(v.string()),
    isApproved: v.boolean(),
    rejectionReason: v.pipe(v.string()),
    signature: v.pipe(v.string(), v.minLength(1, val?.signatureRequired ?? 'Signature is required'))
  })

  const [submitError, setSubmitError] = useState<string | null>(null)

  const { control, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<ReviewFormValues>({
    resolver: valibotResolver(ReviewSchema),
    defaultValues: {
      urgency: 0, assignedToUserId: '', assignedToDepartmentId: '',
      dueDate: '', correctiveAction: '', correctiveActionAr: '',
      reviewerNotes: '', isApproved: true, rejectionReason: '', signature: ''
    }
  })

  const watchApprove = watch('isApproved')

  const handleClose = () => { if (!isSubmitting) setOpen(false) }

  const onSubmit = async (data: ReviewFormValues) => {
    setSubmitError(null)

    try {
      const result = await reviewObservationAction(observation.id, {
        urgency: data.urgency,
        assignedToUserId: data.assignedToUserId || null,
        assignedToDepartmentId: data.assignedToDepartmentId || null,
        dueDate: data.dueDate || null,
        correctiveAction: data.correctiveAction || null,
        correctiveActionAr: data.correctiveActionAr || null,
        reviewerNotes: data.reviewerNotes || null,
        isApproved: data.isApproved,
        rejectionReason: data.isApproved ? null : (data.rejectionReason || null)
      })

      if (!result.success) {
        setSubmitError(result.error || (t?.review?.failed ?? 'Failed to review observation'))
        
return
      }

      onSuccess?.()
      handleClose()
    } catch {
      setSubmitError(t?.review?.failed ?? 'Failed to review observation')
    }
  }

  return (
    <Dialog fullWidth open={open} onClose={handleClose} maxWidth='md' scroll='body'
      PaperProps={{ sx: { borderRadius: '16px', overflow: 'hidden' } }}>
      <DialogTitle sx={{ fontWeight: 700, textAlign: 'center', pt: 4, pb: 2 }}>
        {t?.review?.dialogTitle ?? 'Review Observation'}
      </DialogTitle>
      <DialogContent sx={{ p: 4 }}>
        {submitError && (
          <Alert severity='error' sx={{ mb: 3, borderRadius: '10px' }} onClose={() => setSubmitError(null)}>
            {submitError}
          </Alert>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={3}>
            {/* Decision */}
            <Grid size={{ xs: 12 }}>
              <Typography variant='subtitle2' fontWeight={600} sx={{ mb: 1 }}>
                {t?.review?.fields?.decision ?? 'Decision'}
              </Typography>
              <Controller name='isApproved' control={control} render={({ field: { value, onChange } }) => (
                <RadioGroup row value={String(value)} onChange={e => onChange(e.target.value === 'true')}>
                  <FormControlLabel value='true' control={<Radio />} label={t?.review?.approve ?? 'Approve'} />
                  <FormControlLabel value='false' control={<Radio />} label={t?.review?.reject ?? 'Reject'} />
                </RadioGroup>
              )} />
            </Grid>

            {!watchApprove && (
              <Grid size={{ xs: 12 }}>
                <Controller name='rejectionReason' control={control} render={({ field }) => (
                  <TextField {...field} fullWidth multiline minRows={2} label={t?.review?.fields?.rejectionReason ?? 'Rejection Reason'}
                    error={!!errors.rejectionReason} helperText={errors.rejectionReason?.message} sx={fieldSx} />
                )} />
              </Grid>
            )}

            {watchApprove && (
              <>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller name='urgency' control={control} render={({ field: { value, onChange } }) => (
                    <Autocomplete
                      options={OBSERVATION_URGENCY_LABELS}
                      getOptionLabel={o => isAr ? o.labelAr : o.labelEn}
                      getOptionKey={o => String(o.value)}
                      value={OBSERVATION_URGENCY_LABELS.find(o => o.value === value) ?? OBSERVATION_URGENCY_LABELS[0]}
                      onChange={(_, v) => onChange(v ? v.value : 0)}
                      renderInput={params => (
                        <TextField {...params} fullWidth label={t?.review?.fields?.urgency ?? 'Urgency Level'} error={!!errors.urgency} sx={fieldSx} />
                      )}
                    />
                  )} />
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller name='dueDate' control={control} render={({ field }) => (
                    <TextField {...field} fullWidth type='date' label={t?.review?.fields?.dueDate ?? 'Due Date'}
                      slotProps={{ inputLabel: { shrink: true } }} sx={fieldSx} />
                  )} />
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller name='assignedToUserId' control={control} render={({ field: { value, onChange } }) => (
                    <Autocomplete
                      options={ssrUsers}
                      getOptionKey={opt => String(opt.id)}
                      getOptionLabel={opt => (isAr ? (opt as any).fullNameAr || opt.fullName : opt.fullName)}
                      value={ssrUsers.find(u => u.id === value) || null}
                      onChange={(_, v) => onChange(v ? v.id : '')}
                      renderInput={params => (
                        <TextField {...params} fullWidth label={t?.review?.fields?.assignedTo ?? 'Assign To'}
                          error={!!errors.assignedToUserId} helperText={errors.assignedToUserId?.message} sx={fieldSx} />
                      )}
                    />
                  )} />
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller name='assignedToDepartmentId' control={control} render={({ field: { value, onChange } }) => (
                    <Autocomplete
                      options={ssrDepartments}
                      getOptionKey={opt => opt.id}
                      getOptionLabel={opt => (isAr ? opt.nameAr || opt.name : opt.name)}
                      value={ssrDepartments.find(d => d.id === value) || null}
                      onChange={(_, v) => onChange(v ? v.id : '')}
                      renderInput={params => (
                        <TextField {...params} fullWidth label={t?.review?.fields?.assignedDepartment ?? 'Assign Department'} sx={fieldSx} />
                      )}
                    />
                  )} />
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller name='correctiveAction' control={control} render={({ field }) => (
                    <TextField {...field} fullWidth multiline minRows={2} label={t?.review?.fields?.correctiveAction ?? 'Corrective Action (English)'}
                      error={!!errors.correctiveAction} helperText={errors.correctiveAction?.message} sx={fieldSx} />
                  )} />
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller name='correctiveActionAr' control={control} render={({ field }) => (
                    <TextField {...field} fullWidth multiline minRows={2} label={t?.review?.fields?.correctiveActionAr ?? 'Corrective Action (Arabic)'} sx={fieldSx} />
                  )} />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <Controller name='reviewerNotes' control={control} render={({ field }) => (
                    <TextField {...field} fullWidth multiline minRows={2} label={t?.review?.fields?.reviewerNotes ?? 'Reviewer Notes'} sx={fieldSx} />
                  )} />
                </Grid>
              </>
            )}

            <Grid size={{ xs: 12 }}>
              <Controller name='signature' control={control} render={({ field: { value, onChange } }) => (
                <FormControl error={!!errors.signature} fullWidth>
                  <SignaturePadField value={value} onChange={onChange} label={t?.review?.signaturePrompt ?? 'Sign to confirm review'} />
                  {errors.signature?.message && <FormHelperText>{errors.signature.message}</FormHelperText>}
                </FormControl>
              )} />
            </Grid>
          </Grid>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 4 }}>
            <Button variant='outlined' onClick={handleClose} disabled={isSubmitting}
              sx={{ borderRadius: '10px', px: 4, py: 1.5, fontWeight: 600 }}>
              {t?.review?.cancel ?? 'Cancel'}
            </Button>
            <Button type='submit' variant='contained' color='info' disabled={isSubmitting}
              startIcon={isSubmitting ? <CircularProgress size={16} color='inherit' /> : undefined}
              sx={{ borderRadius: '10px', px: 4, py: 1.5, fontWeight: 600 }}>
              {isSubmitting ? (t?.review?.submitting ?? 'Submitting...') : (t?.review?.dialogTitle ?? 'Review')}
            </Button>
          </Box>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default ObservationReviewDialog
