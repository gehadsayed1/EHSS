'use client'

import { useState, useEffect } from 'react'

import { useParams } from 'next/navigation'

import { Controller, useForm } from 'react-hook-form'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Box,
  Typography,
  Button,
  TextField,
  MenuItem,
  CircularProgress,
  IconButton
} from '@mui/material'
import { toast } from 'react-hot-toast'

import { useDictionary } from '@/contexts/DictionaryContext'
import { updateAttendance } from '@/services/training/attendance'
import { TRAINEE_RATING_CODES, buildTraineeRatingMeta, type TraineeRatingCode, type TrainingAttendance, type UpdateAttendanceRequest } from '@/types/training'

interface AttendanceEvaluationDialogProps {
  open: boolean
  onClose: () => void
  onRefresh: () => void
  record: TrainingAttendance | null
}

const AttendanceEvaluationDialog = ({
  open,
  onClose,
  onRefresh,
  record
}: AttendanceEvaluationDialogProps) => {
  const { lang: locale } = useParams()
  const dictionary = useDictionary()
  const tAtt = (dictionary as any)?.training?.attendance || {}
  const tTr = (dictionary as any)?.training?.traineeRating || {}
  const shared = (dictionary as any)?.shared || {}

  const [saving, setSaving] = useState(false)

  const traineeRatingMeta = buildTraineeRatingMeta(tTr)

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<UpdateAttendanceRequest>({
    defaultValues: {
      id: '',
      status: '',
      rating: '',
      preTestScore: undefined,
      postTestScore: undefined,
      notes: ''
    }
  })

  useEffect(() => {
    if (open && record) {
      reset({
        id: record.id,
        status: String(record.status || 'Present'),
        rating: record.rating || '',
        preTestScore: record.preTestScore ?? undefined,
        postTestScore: record.postTestScore ?? undefined,
        notes: record.notes || ''
      })
    }
  }, [open, record, reset])

  const handleClose = () => {
    if (!saving) {
      onClose()
    }
  }

  const onSubmit = async (data: UpdateAttendanceRequest) => {
    try {
      setSaving(true)

      const STATUS_MAP: Record<string, number> = {
        Present: 0,
        Absent: 1,
        Excused: 2
      }

      const payload: UpdateAttendanceRequest = {
        id: data.id,
        status: STATUS_MAP[data.status as string] as any,
        rating: data.rating || undefined,
        preTestScore: data.preTestScore !== '' as any ? Number(data.preTestScore) : undefined,
        postTestScore: data.postTestScore !== '' as any ? Number(data.postTestScore) : undefined,
        notes: data.notes || undefined
      }

      await updateAttendance(payload)
      toast.success(shared.messages?.success || 'Updated successfully')

      onClose()
      onRefresh()
    } catch (error) {
      console.error(error)
      toast.error(shared.messages?.error || 'Failed to update attendance')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth='sm' fullWidth PaperProps={{ sx: { borderRadius: 2 } }}>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Typography variant='h6' component='span' fontWeight={700}>
          {tAtt.evaluateAttendance || (locale === 'ar' ? 'تقييم المتدرب' : 'Evaluate Trainee')}
        </Typography>
        <IconButton onClick={handleClose} size='small' disabled={saving}>
          <i className='ri-close-line' />
        </IconButton>
      </DialogTitle>

      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 3 }}>
          {record && (
            <Typography variant='subtitle2' color='primary' fontWeight={600} sx={{ mb: -1 }}>
              {record.employeeName || record.employeeId}
            </Typography>
          )}

          <Controller
            name='status'
            control={control}
            rules={{ required: locale === 'ar' ? 'الحالة مطلوبة' : 'Status is required' }}
            render={({ field }) => (
              <TextField
                {...field}
                select
                fullWidth
                label={tAtt.status || (locale === 'ar' ? 'الحالة' : 'Status')}
                error={!!errors.status}
                helperText={errors.status?.message}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
              >
                <MenuItem value='Present'>{tAtt.present || (locale === 'ar' ? 'حاضر' : 'Present')}</MenuItem>
                <MenuItem value='Absent'>{tAtt.absent || (locale === 'ar' ? 'غائب' : 'Absent')}</MenuItem>
                <MenuItem value='Excused'>{tAtt.excused || (locale === 'ar' ? 'مُعتذر' : 'Excused')}</MenuItem>
              </TextField>
            )}
          />

          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
            <Controller
              name='preTestScore'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  type='number'
                  inputProps={{ min: 0, max: 100 }}
                  fullWidth
                  label={tAtt.preTestScore || (locale === 'ar' ? 'درجة الاختبار القبلي' : 'Pre-Test Score')}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                />
              )}
            />
            <Controller
              name='postTestScore'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  type='number'
                  inputProps={{ min: 0, max: 100 }}
                  fullWidth
                  label={tAtt.postTestScore || (locale === 'ar' ? 'درجة الاختبار البعدي' : 'Post-Test Score')}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                />
              )}
            />
          </Box>

          <Controller
            name='rating'
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                select
                fullWidth
                label={tAtt.traineeRating || (locale === 'ar' ? 'تقييم المتدرب' : 'Trainee Rating')}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
              >
                <MenuItem value=''><em>{locale === 'ar' ? 'غير مقيم' : 'Not rated'}</em></MenuItem>
                {TRAINEE_RATING_CODES.map(code => (
                  <MenuItem key={code} value={code}>
                    {traineeRatingMeta[code].label}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />

          <Controller
            name='notes'
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                multiline
                rows={3}
                fullWidth
                label={tAtt.notes || (locale === 'ar' ? 'ملاحظات' : 'Notes')}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
              />
            )}
          />

        </DialogContent>
        <Box sx={{ p: 3, pt: 2, display: 'flex', justifyContent: 'flex-end', gap: 2, borderTop: '1px solid', borderColor: 'divider' }}>
          <Button onClick={handleClose} disabled={saving} variant='outlined' color='secondary' sx={{ borderRadius: '8px', px: 3 }}>
            {shared.cancel || 'Cancel'}
          </Button>
          <Button type='submit' disabled={saving} variant='contained' sx={{ borderRadius: '8px', px: 3 }}>
            {saving ? <CircularProgress size={22} color='inherit' /> : (shared.save || 'Save')}
          </Button>
        </Box>
      </form>
    </Dialog>
  )
}

export default AttendanceEvaluationDialog
