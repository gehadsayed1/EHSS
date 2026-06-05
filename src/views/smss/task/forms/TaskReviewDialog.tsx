'use client'

import { useState } from 'react'

import { useParams } from 'next/navigation'

import {
  Dialog, DialogContent, DialogTitle, Grid, TextField, Button, Box,
  Autocomplete, Alert, CircularProgress
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'

import { reviewTaskAction } from '@/server/actions/taskActions'
import { useTaskTranslations } from '@/hooks/useTaskTranslations'
import type { User } from '@/services/usersService'
import type { Department } from '@/server/queries/lookupQueries'
import type { TaskListItemDTO } from '@/server/queries/taskQueries'

type ReviewFormValues = {
  assignedToUserId: string
  assignedToDepartmentId: string
  dueDate: string
  reviewerNotes: string
  priority: number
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

const PRIORITY_OPTIONS = [
  { value: 0, labelEn: 'Low', labelAr: 'منخفضة' },
  { value: 1, labelEn: 'Medium', labelAr: 'متوسطة' },
  { value: 2, labelEn: 'High', labelAr: 'عالية' },
  { value: 3, labelEn: 'Critical', labelAr: 'حرجة' }
]

interface Props {
  open: boolean
  setOpen: (open: boolean) => void
  task: TaskListItemDTO
  ssrUsers?: User[]
  ssrDepartments?: Department[]
  onSuccess?: () => void
}

const TaskReviewDialog = ({ open, setOpen, task, ssrUsers = [], ssrDepartments = [], onSuccess }: Props) => {
  const { lang } = useParams() as { lang: 'ar' | 'en' }
  const isAr = lang === 'ar'
  const t = useTaskTranslations()
  const val = t?.validation

  const ReviewSchema = v.object({
    assignedToUserId: v.pipe(v.string(), v.minLength(1, val?.assignedToRequired ?? 'Assignee is required')),
    assignedToDepartmentId: v.pipe(v.string()),
    dueDate: v.pipe(v.string()),
    reviewerNotes: v.pipe(v.string()),
    priority: v.pipe(v.number())
  })

  const [submitError, setSubmitError] = useState<string | null>(null)

  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<ReviewFormValues>({
    resolver: valibotResolver(ReviewSchema),
    defaultValues: {
      assignedToUserId: '', assignedToDepartmentId: '',
      dueDate: '', reviewerNotes: '', priority: 0
    }
  })

  const handleClose = () => { if (!isSubmitting) setOpen(false) }

  const onSubmit = async (data: ReviewFormValues) => {
    setSubmitError(null)

    try {
      const result = await reviewTaskAction(task.id, {
        assignedToUserId: data.assignedToUserId || null,
        assignedToDepartmentId: data.assignedToDepartmentId || null,
        dueDate: data.dueDate || null,
        reviewerNotes: data.reviewerNotes || null,
        priority: data.priority
      })

      if (!result.success) {
        setSubmitError(result.error || (t?.review?.failed ?? 'Failed to review task'))
        
return
      }

      onSuccess?.()
      handleClose()
    } catch {
      setSubmitError(t?.review?.failed ?? 'Failed to review task')
    }
  }

  return (
    <Dialog fullWidth open={open} onClose={handleClose} maxWidth='md' scroll='body'
      PaperProps={{ sx: { borderRadius: '16px', overflow: 'hidden' } }}>
      <DialogTitle sx={{ fontWeight: 700, textAlign: 'center', pt: 4, pb: 2 }}>
        {t?.review?.dialogTitle ?? 'Review & Assign Task'}
      </DialogTitle>
      <DialogContent sx={{ p: 4 }}>
        {submitError && (
          <Alert severity='error' sx={{ mb: 3, borderRadius: '10px' }} onClose={() => setSubmitError(null)}>
            {submitError}
          </Alert>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Controller name='priority' control={control} render={({ field: { value, onChange } }) => (
                <Autocomplete
                  options={PRIORITY_OPTIONS}
                  getOptionLabel={o => isAr ? o.labelAr : o.labelEn}
                  getOptionKey={o => String(o.value)}
                  value={PRIORITY_OPTIONS.find(o => o.value === value) ?? PRIORITY_OPTIONS[0]}
                  onChange={(_, v) => onChange(v ? v.value : 0)}
                  renderInput={params => (
                    <TextField {...params} fullWidth label={t?.review?.fields?.priority ?? 'Priority'} sx={fieldSx} />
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

            <Grid size={{ xs: 12 }}>
              <Controller name='reviewerNotes' control={control} render={({ field }) => (
                <TextField {...field} fullWidth multiline minRows={2} label={t?.review?.fields?.reviewerNotes ?? 'Reviewer Notes'} sx={fieldSx} />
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
              {isSubmitting ? (t?.review?.submitting ?? 'Submitting...') : (t?.review?.dialogTitle ?? 'Review & Assign')}
            </Button>
          </Box>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default TaskReviewDialog
