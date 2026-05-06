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
  IconButton,
  Autocomplete
} from '@mui/material'
import { toast } from 'react-hot-toast'

import { useDictionary } from '@/contexts/DictionaryContext'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import { createAttendance } from '@/services/training/attendance'
import type { CreateAttendanceRequest } from '@/types/training'

/** User from `/Users` — `employeeId` is sent to attendance API (falls back to user id if unlinked). */
export type AttendanceParticipantOption = {
  userId: string
  label: string
  employeeId: string
}

interface AttendanceFormDialogProps {
  open: boolean
  onClose: () => void
  onRefresh: () => void
  sessionId: string
  participants: AttendanceParticipantOption[]
  existingEmployeeIds: Set<string>
}

const DEFAULT_FORM = {
  participant: null as AttendanceParticipantOption | null,
  status: 'Present',
  attendanceDate: new Date(),
  attendanceTime: (() => {
    const d = new Date()

    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  })(),
  signature: '',
  notes: ''
}

const AttendanceFormDialog = ({
  open,
  onClose,
  onRefresh,
  sessionId,
  participants,
  existingEmployeeIds
}: AttendanceFormDialogProps) => {
  const { lang: locale } = useParams()
  const dictionary = useDictionary()
  const tAtt = (dictionary as any)?.training?.attendance || {}
  const tSess = (dictionary as any)?.training?.sessions || {}
  const shared = (dictionary as any)?.shared || {}

  const [saving, setSaving] = useState(false)

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors }
  } = useForm({
    defaultValues: DEFAULT_FORM
  })

  const watchStatus = watch('status')

  const availableParticipants = participants.filter(p => !existingEmployeeIds.has(p.employeeId))

  useEffect(() => {
    if (open) {
      reset({ ...DEFAULT_FORM })
    }
  }, [open, reset])

  const handleClose = () => {
    if (!saving) {
      reset({ ...DEFAULT_FORM })
      onClose()
    }
  }

  const onSubmit = async (data: typeof DEFAULT_FORM) => {
    if (!data.participant) return

    try {
      setSaving(true)

      let attendanceTimeIso: string

      if (data.attendanceDate && data.attendanceTime) {
        const [h, m] = data.attendanceTime.split(':').map(Number)

        if (!Number.isNaN(h) && !Number.isNaN(m)) {
          const d = new Date(data.attendanceDate)

          d.setHours(h, m, 0, 0)
          attendanceTimeIso = d.toISOString()
        } else {
          attendanceTimeIso = new Date().toISOString()
        }
      } else {
        attendanceTimeIso = new Date().toISOString()
      }

      const STATUS_MAP: Record<string, number> = {
        Present: 0,
        Absent: 1,
        Excused: 2
      }

      const payload: CreateAttendanceRequest = {
        sessionId,
        employeeId: data.participant.employeeId,
        status: STATUS_MAP[data.status] ?? 0,
        attendanceTime: attendanceTimeIso,
        signature: (data.signature && String(data.signature).trim()) || '',
        notes: (data.notes && String(data.notes).trim()) || ''
      }

      await createAttendance(payload)
      toast.success(shared.messages?.success || 'Added successfully')

      reset({ ...DEFAULT_FORM })
      onClose()
      onRefresh()
    } catch (error: any) {
      console.error(error)

      const errMsgs = error.response?.data?.errors
        ? Object.values(error.response.data.errors).flat().join(' | ')
        : error.response?.data?.message || error.response?.data?.title || error.message

      toast.error(errMsgs || shared.messages?.error || 'Failed to add attendance')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth='sm'
      fullWidth
      slotProps={{ paper: { sx: { borderRadius: 0 } } }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Typography variant='h6' component='span' fontWeight={700}>
          {tAtt.addAttendance || (locale === 'ar' ? 'تسجيل حضور' : 'Add Attendance')}
        </Typography>
        <IconButton onClick={handleClose} size='small' disabled={saving}>
          <i className='ri-close-line' />
        </IconButton>
      </DialogTitle>

      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 3 }}>
          <Controller
            name='participant'
            control={control}
            rules={{ required: locale === 'ar' ? 'اختر المستخدم' : 'User is required' }}
            render={({ field }) => (
              <Autocomplete
                {...field}
                options={availableParticipants}
                getOptionLabel={o => o.label}
                getOptionKey={o => o.userId}
                isOptionEqualToValue={(a, b) => a.userId === b.userId}
                onChange={(_, newValue) => field.onChange(newValue)}
                renderOption={(props, option) => {
                  const { key: _muiKey, ...liProps } = props

                  return (
                    <li key={option.userId} {...liProps}>
                      {option.label}
                    </li>
                  )
                }}
                renderInput={params => (
                  <TextField
                    {...params}
                    label={
                      tAtt.selectUser ||
                      tSess.attendee ||
                      (locale === 'ar' ? 'المستخدم (متدرب)' : 'User (trainee)')
                    }
                    error={!!errors.participant}
                    helperText={errors.participant?.message as string}
                  />
                )}
              />
            )}
          />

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
              >
                <MenuItem value='Present'>{tAtt.present || (locale === 'ar' ? 'حاضر' : 'Present')}</MenuItem>
                <MenuItem value='Absent'>{tAtt.absent || (locale === 'ar' ? 'غائب' : 'Absent')}</MenuItem>
                <MenuItem value='Excused'>{tAtt.excused || (locale === 'ar' ? 'مُعتذر' : 'Excused')}</MenuItem>
              </TextField>
            )}
          />

          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
            <Controller
              name='attendanceDate'
              control={control}
              render={({ field }) => (
                <AppReactDatepicker
                  selected={field.value}
                  onChange={(date: Date | null) => field.onChange(date)}
                  dateFormat='dd/MM/yyyy'
                  customInput={
                    <TextField
                      fullWidth
                      label={tAtt.date || (locale === 'ar' ? 'التاريخ' : 'Date')}
                    />
                  }
                />
              )}
            />
            <Controller
              name='attendanceTime'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  type='time'
                  fullWidth
                  label={tAtt.time || (locale === 'ar' ? 'الوقت' : 'Time')}
                  InputLabelProps={{ shrink: true }}
                />
              )}
            />
          </Box>

          {watchStatus === 'Present' && (
            <Box>
              <Controller
                name='signature'
                control={control}
                render={({ field }) => (
                  <SignaturePadField
                    value={field.value}
                    onChange={field.onChange}
                    label={tAtt.signature || (locale === 'ar' ? 'التوقيع' : 'Signature')}
                  />
                )}
              />
            </Box>
          )}

          <Controller
            name='notes'
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                multiline
                minRows={2}
                size='small'
                label={tAtt.notes || (locale === 'ar' ? 'ملاحظات' : 'Notes')}
              />
            )}
          />

        </DialogContent>
        <Box sx={{ p: 3, pt: 2, display: 'flex', justifyContent: 'flex-end', gap: 2, borderTop: '1px solid', borderColor: 'divider' }}>
          <Button onClick={handleClose} disabled={saving} variant='outlined' color='secondary' sx={{ px: 3, borderRadius: 0 }}>
            {shared.cancel || 'Cancel'}
          </Button>
          <Button type='submit' disabled={saving} variant='contained' sx={{ px: 3, borderRadius: 0 }}>
            {saving ? <CircularProgress size={22} color='inherit' /> : (shared.save || 'Save')}
          </Button>
        </Box>
      </form>
    </Dialog>
  )
}

export default AttendanceFormDialog
