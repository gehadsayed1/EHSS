'use client'

import { useState, useEffect } from 'react'

import { useParams } from 'next/navigation'

import { Controller, useForm } from 'react-hook-form'
import {
  Drawer,
  Box,
  Typography,
  Button,
  TextField,
  MenuItem,
  CircularProgress,
  Divider,
  IconButton,
  Chip,
  OutlinedInput,
  Select,
  FormControl,
  InputLabel,
  FormHelperText
} from '@mui/material'
import { toast } from 'react-hot-toast'

import { useDictionary } from '@/contexts/DictionaryContext'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { createSession, getSessionById, updateSession } from '@/services/training/sessions'
import { getProgramsList } from '@/services/training/programs'
import { getPlansList } from '@/services/training/plans'
import { getEmployeesAll } from '@/services/employeesService'
import { getExternalEntitiesAll } from '@/services/externalEntitesServices'
import type { CreateSessionRequest, TrainingSession } from '@/types/training'

const DEFAULT_SESSION_FORM = {
  programId: '',
  planId: '',
  startDate: null as Date | null,
  endDate: null as Date | null,
  startTime: '',
  endTime: '',
  location: '',
  locationAr: '',
  onlineLink: '',
  trainerId: '',
  externalTrainerName: '',
  plannedParticipants: 0,
  employeeIds: [] as string[]
}

const isoToDate = (value: string | undefined): Date | null => {
  if (!value) return null
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

const toTimeInputValue = (value: string | undefined): string => {
  if (!value) return ''
  if (value.includes('T')) {
    const d = new Date(value)
    if (Number.isNaN(d.getTime())) return ''
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  }
  return value.length >= 5 ? value.slice(0, 5) : value
}

const sessionToFormValues = (s: TrainingSession) => ({
  ...DEFAULT_SESSION_FORM,
  programId: s.programId,
  planId: s.planId || '',
  startDate: isoToDate(s.startDate),
  endDate: isoToDate(s.endDate),
  startTime: toTimeInputValue(s.startTime),
  endTime: toTimeInputValue(s.endTime),
  location: s.location || '',
  locationAr: s.locationAr || '',
  onlineLink: s.onlineLink || '',
  trainerId: s.trainerId || '',
  externalTrainerName: s.externalTrainerName ?? '',
  plannedParticipants: s.plannedParticipants ?? s.capacity ?? 0,
  employeeIds: s.employeeIds ?? []
})

interface SessionFormDrawerProps {
  open: boolean
  onClose: () => void
  onRefresh: () => void
  editingSessionId?: string | null
}

const SessionFormDrawer = ({ open, onClose, onRefresh, editingSessionId = null }: SessionFormDrawerProps) => {
  const { lang: locale } = useParams()
  const dictionary = useDictionary()
  const t = (dictionary as any)?.training?.sessions || {}
  const shared = (dictionary as any)?.shared || {}

  const [saving, setSaving] = useState(false)

  // Lookup Data
  const [programs, setPrograms] = useState<any[]>([])
  const [plans, setPlans] = useState<any[]>([])
  const [employees, setEmployees] = useState<any[]>([])
  const [externalEntities, setExternalEntities] = useState<any[]>([])

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors }
  } = useForm<any>({
    mode: 'onChange',
    defaultValues: DEFAULT_SESSION_FORM
  })

  useEffect(() => {
    if (!open) return

    const fetchLookups = async () => {
      try {
        const [progs, plns, emps, exts] = await Promise.allSettled([
          getProgramsList(),
          getPlansList(),
          getEmployeesAll(),
          getExternalEntitiesAll()
        ])

        if (progs.status === 'fulfilled') setPrograms(progs.value || [])
        if (plns.status === 'fulfilled') setPlans(plns.value || [])
        if (emps.status === 'fulfilled') setEmployees(emps.value || [])
        if (exts.status === 'fulfilled') setExternalEntities(exts.value || [])
      } catch {
        // individual failures handled above
      }
    }

    fetchLookups()
  }, [open])

  useEffect(() => {
    if (!open) return

    if (!editingSessionId) {
      reset({ ...DEFAULT_SESSION_FORM })
      return
    }

    let cancelled = false

    void (async () => {
      try {
        const s = await getSessionById(editingSessionId)
        if (!cancelled) reset(sessionToFormValues(s))
      } catch (error) {
        console.error(error)
        if (!cancelled) toast.error(shared.loadFailed || 'Failed to load session')
      }
    })()

    return () => {
      cancelled = true
    }
  }, [open, editingSessionId, reset])

  const handleClose = () => {
    if (!saving) {
      reset({ ...DEFAULT_SESSION_FORM })
      onClose()
    }
  }

  const onSubmit = async (data: any) => {
    try {
      setSaving(true)

      const combineDateAndTime = (date: Date | null, time: string): Date | null => {
        if (!date || !time || time.length < 4) return null
        const [h, m] = time.split(':').map(v => Number.parseInt(v, 10))
        if (Number.isNaN(h) || Number.isNaN(m)) return null
        return new Date(date.getFullYear(), date.getMonth(), date.getDate(), h, m, 0, 0)
      }

      const startInstant = combineDateAndTime(data.startDate, data.startTime)
      const endInstant = combineDateAndTime(data.endDate, data.endTime)
      if (startInstant && endInstant && endInstant.getTime() < startInstant.getTime()) {
        toast.error(
          locale === 'ar'
            ? 'تاريخ/وقت الانتهاء يجب أن يكون بعد البدء'
            : 'End date/time must be on or after start date/time'
        )
        setSaving(false)
        return
      }

      // Format Date object => "2026-04-15T00:00:00"
      const fmtDateOnly = (date: Date | null) => {
        if (!date) return ''
        const pad = (n: number) => String(n).padStart(2, '0')
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T00:00:00`
      }

      // Combine date (Date obj) + time string "HH:mm" => "2026-04-15T09:00:00"
      const fmtDateTime = (date: Date | null, time: string) => {
        if (!date || !time) return ''
        const pad = (n: number) => String(n).padStart(2, '0')
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${time}:00`
      }

      const trimOrNull = (v: unknown) => {
        if (v == null || typeof v !== 'string') return null
        const s = v.trim()
        return s.length ? s : null
      }

      const model: CreateSessionRequest = {
        planId: trimOrNull(data.planId),
        programId: data.programId,
        startDate: fmtDateOnly(data.startDate),
        endDate: fmtDateOnly(data.endDate),
        startTime: fmtDateTime(data.startDate, data.startTime),
        endTime: fmtDateTime(data.endDate, data.endTime),
        location: trimOrNull(data.location),
        locationAr: trimOrNull(data.locationAr),
        onlineLink: trimOrNull(data.onlineLink),
        trainerId: trimOrNull(data.trainerId),
        externalTrainerName: trimOrNull(data.externalTrainerName),
        plannedParticipants: Number(data.plannedParticipants),
        employeeIds: Array.isArray(data.employeeIds) ? data.employeeIds : []
      }

      if (editingSessionId) {
        await updateSession(editingSessionId, model)
        toast.success(shared.success || 'Session updated successfully')
      } else {
        await createSession(model)
        toast.success(shared.success || 'Session created successfully')
      }

      reset({ ...DEFAULT_SESSION_FORM })
      onClose()
      onRefresh()
    } catch (error) {
      console.error(error)
      toast.error(shared.error || 'Failed to create session')
    } finally {
      setSaving(false)
    }
  }

  const fieldSx = {
    '& .MuiOutlinedInput-root': { borderRadius: '8px' }
  }

  return (
    <Drawer
      anchor='right'
      open={open}
      onClose={handleClose}
      PaperProps={{ sx: { width: { xs: '100%', sm: 520 }, p: 0 } }}
    >
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 5,
          py: 4,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: '10px',
              bgcolor: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white'
            }}
          >
            <i className='ri-calendar-event-line' style={{ fontSize: 20 }} />
          </Box>
          <Typography variant='h6' fontWeight={700}>
            {editingSessionId ? (t.editSession || 'Edit Session') : (t.addNew || 'Add Session')}
          </Typography>
        </Box>
        <IconButton onClick={handleClose} disabled={saving} size='small'>
          <i className='ri-close-line' />
        </IconButton>
      </Box>

      {/* Form */}
      <Box
        component='form'
        onSubmit={handleSubmit(onSubmit)}
        sx={{ overflowY: 'auto', px: 5, py: 4, display: 'flex', flexDirection: 'column', gap: 4 }}
      >
        {/* Program & Plan */}
        <Box>
          <Typography variant='subtitle2' color='text.secondary' fontWeight={700} sx={{ mb: 2, textTransform: 'uppercase', letterSpacing: 0.5 }}>
            {locale === 'ar' ? 'البرنامج والخطة' : 'Program & Plan'}
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Controller
              name='programId'
              control={control}
              rules={{ required: locale === 'ar' ? 'البرنامج مطلوب' : 'Program is required' }}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  fullWidth
                  label={t.program || 'Training Program'}
                  error={!!errors.programId}
                  helperText={errors.programId?.message as string}
                  sx={fieldSx}
                  suppressHydrationWarning
                >
                  <MenuItem value=''>{locale === 'ar' ? '-- اختر برنامجاً --' : '-- Select Program --'}</MenuItem>
                  {programs.map(p => {
                    const label =
                      (locale === 'ar' ? (p.nameAr?.trim() || p.name?.trim()) : (p.name?.trim() || p.nameAr?.trim())) ||
                      p.programNumber ||
                      '—'
                    return (
                      <MenuItem key={p.id} value={p.id}>
                        {label}
                      </MenuItem>
                    )
                  })}
                </TextField>
              )}
            />

            <Controller
              name='planId'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  fullWidth
                  label={t.plan || 'Training Plan (Optional)'}
                  sx={fieldSx}
                  suppressHydrationWarning
                >
                  <MenuItem value=''>{locale === 'ar' ? '-- بدون خطة --' : '-- No Plan --'}</MenuItem>
                  {plans.map(p => (
                    <MenuItem key={p.id} value={p.id}>
                      {locale === 'ar' ? (p.titleAr || p.title || p.year) : (p.title || p.year)}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
          </Box>
        </Box>

        <Divider />

        {/* Date & Time */}
        <Box>
          <Typography variant='subtitle2' color='text.secondary' fontWeight={700} sx={{ mb: 2, textTransform: 'uppercase', letterSpacing: 0.5 }}>
            {locale === 'ar' ? 'التاريخ والوقت' : 'Date & Time'}
          </Typography>

          {/* Row 1: Dates */}
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 3, mb: 3 }}>
            {/* Start Date */}
            <Controller
              name='startDate'
              control={control}
              rules={{ required: locale === 'ar' ? 'تاريخ البدء مطلوب' : 'Start date is required' }}
              render={({ field }) => (
                <AppReactDatepicker
                  selected={field.value}
                  onChange={(date: Date | null) => field.onChange(date)}
                  dateFormat='dd/MM/yyyy'
                  popperPlacement='bottom-start'
                  customInput={
                    <TextField
                      fullWidth
                      label={t.startDate || 'Start Date'}
                      error={!!errors.startDate}
                      helperText={errors.startDate?.message as string}
                      sx={fieldSx}
                      suppressHydrationWarning
                    />
                  }
                />
              )}
            />

            {/* End Date */}
            <Controller
              name='endDate'
              control={control}
              rules={{ required: locale === 'ar' ? 'تاريخ الانتهاء مطلوب' : 'End date is required' }}
              render={({ field }) => (
                <AppReactDatepicker
                  selected={field.value}
                  onChange={(date: Date | null) => field.onChange(date)}
                  dateFormat='dd/MM/yyyy'
                  popperPlacement='bottom-end'
                  customInput={
                    <TextField
                      fullWidth
                      label={t.endDate || 'End Date'}
                      error={!!errors.endDate}
                      helperText={errors.endDate?.message as string}
                      sx={fieldSx}
                      suppressHydrationWarning
                    />
                  }
                />
              )}
            />
          </Box>

          {/* Row 2: Times — native time inputs, side by side */}
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 3, mt: 1 }}>
            <TextField
              fullWidth
              type='time'
              label={t.startTime || 'Start Time'}
              InputLabelProps={{ shrink: true }}
              error={!!errors.startTime}
              helperText={errors.startTime?.message as string}
              sx={fieldSx}
              suppressHydrationWarning
              {...register('startTime', { required: locale === 'ar' ? 'وقت البدء مطلوب' : 'Start time is required' })}
            />
            <TextField
              fullWidth
              type='time'
              label={t.endTime || 'End Time'}
              InputLabelProps={{ shrink: true }}
              error={!!errors.endTime}
              helperText={errors.endTime?.message as string}
              sx={fieldSx}
              suppressHydrationWarning
              {...register('endTime', { required: locale === 'ar' ? 'وقت الانتهاء مطلوب' : 'End time is required' })}
            />
          </Box>
        </Box>
        <Divider />

        {/* Location */}
        <Box>
          <Typography variant='subtitle2' color='text.secondary' fontWeight={700} sx={{ mb: 2, textTransform: 'uppercase', letterSpacing: 0.5 }}>
            {locale === 'ar' ? 'الموقع' : 'Location'}
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <TextField
              fullWidth
              label={locale === 'ar' ? 'الموقع (إنجليزي)' : 'Location'}
              sx={fieldSx}
              suppressHydrationWarning
              {...register('location')}
            />
            <TextField
              fullWidth
              label={locale === 'ar' ? 'الموقع (عربي)' : 'Location (Arabic)'}
              sx={fieldSx}
              suppressHydrationWarning
              {...register('locationAr')}
            />
            <TextField
              fullWidth
              label={locale === 'ar' ? 'رابط الاجتماع الإلكتروني' : 'Online Meeting Link'}
              placeholder='https://...'
              sx={fieldSx}
              suppressHydrationWarning
              {...register('onlineLink')}
            />
          </Box>
        </Box>

        <Divider />

        {/* Trainer */}
        <Box>
          <Typography variant='subtitle2' color='text.secondary' fontWeight={700} sx={{ mb: 2, textTransform: 'uppercase', letterSpacing: 0.5 }}>
            {locale === 'ar' ? 'المدرب' : 'Trainer'}
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Controller
              name='trainerId'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  fullWidth
                  label={locale === 'ar' ? 'مدرب داخلي (موظف)' : 'Internal Trainer (Employee)'}
                  sx={fieldSx}
                  suppressHydrationWarning
                >
                  <MenuItem value=''>{locale === 'ar' ? '-- اختر مدرباً --' : '-- Select Trainer --'}</MenuItem>
                  {employees.map((emp: any) => (
                    <MenuItem key={emp.id} value={emp.id}>
                      {emp.fullName || emp.name || emp.email}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />

            {externalEntities.length > 0 && (
              <TextField
                select
                fullWidth
                defaultValue=''
                label={locale === 'ar' ? 'جهة تدريب خارجية (اختياري)' : 'External provider (optional)'}
                sx={fieldSx}
                suppressHydrationWarning
                onChange={e => {
                  const id = e.target.value
                  const ent = externalEntities.find((x: any) => String(x.id) === id)
                  const name = ent
                    ? (ent.name ?? ent.nameEn ?? ent.nameAr ?? ent.title ?? '')
                    : ''
                  setValue('externalTrainerName', name, { shouldDirty: true })
                }}
              >
                <MenuItem value=''>{locale === 'ar' ? '— اختر من القائمة —' : '— Pick from list —'}</MenuItem>
                {externalEntities.map((ent: any) => (
                  <MenuItem key={ent.id} value={String(ent.id)}>
                    {ent.name ?? ent.nameEn ?? ent.nameAr ?? ent.title ?? ent.id}
                  </MenuItem>
                ))}
              </TextField>
            )}

            <TextField
              fullWidth
              label={locale === 'ar' ? 'اسم المدرب الخارجي' : 'External trainer name'}
              sx={fieldSx}
              suppressHydrationWarning
              {...register('externalTrainerName')}
            />
          </Box>
        </Box>

        <Divider />

        {/* Participants */}
        <Box>
          <Typography variant='subtitle2' color='text.secondary' fontWeight={700} sx={{ mb: 2, textTransform: 'uppercase', letterSpacing: 0.5 }}>
            {locale === 'ar' ? 'المشاركون' : 'Participants'}
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <TextField
              fullWidth
              type='number'
              label={t.plannedParticipants || 'Planned Participants'}
              inputProps={{ min: 0 }}
              error={!!errors.plannedParticipants}
              helperText={errors.plannedParticipants?.message as string}
              sx={fieldSx}
              suppressHydrationWarning
              {...register('plannedParticipants', {
                required: locale === 'ar' ? 'عدد المشاركين مطلوب' : 'Planned participants is required',
                min: { value: 1, message: locale === 'ar' ? 'يجب أن يكون أكبر من 0' : 'Must be greater than 0' }
              })}
            />

            <Controller
              name='employeeIds'
              control={control}
              render={({ field }) => (
                <FormControl fullWidth>
                  <InputLabel>{locale === 'ar' ? 'الموظفون المشاركون' : 'Participating Employees'}</InputLabel>
                  <Select
                    {...field}
                    multiple
                    input={<OutlinedInput label={locale === 'ar' ? 'الموظفون المشاركون' : 'Participating Employees'} />}
                    renderValue={(selected: string[]) => (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {selected.map(id => {
                          const emp = employees.find((e: any) => e.id === id)
                          return (
                            <Chip
                              key={id}
                              label={emp ? (emp.fullName || emp.name || emp.email) : id}
                              size='small'
                            />
                          )
                        })}
                      </Box>
                    )}
                    sx={{ borderRadius: '8px' }}
                    suppressHydrationWarning
                  >
                    {employees.map((emp: any) => (
                      <MenuItem key={emp.id} value={emp.id}>
                        {emp.fullName || emp.name || emp.email}
                      </MenuItem>
                    ))}
                  </Select>
                  <FormHelperText>{locale === 'ar' ? 'يمكن اختيار أكثر من موظف' : 'Multiple selection allowed'}</FormHelperText>
                </FormControl>
              )}
            />
          </Box>
        </Box>

        {/* Footer Actions */}
        <Box sx={{ display: 'flex', gap: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
          <Button
            fullWidth
            variant='outlined'
            color='secondary'
            onClick={handleClose}
            disabled={saving}
            sx={{ borderRadius: '8px', py: 2.5, fontWeight: 600 }}
            suppressHydrationWarning
          >
            {shared.cancel || 'Cancel'}
          </Button>
          <Button
            fullWidth
            type='submit'
            variant='contained'
            disabled={saving}
            sx={{ borderRadius: '8px', py: 2.5, fontWeight: 700 }}
            suppressHydrationWarning
          >
            {saving ? <CircularProgress size={22} color='inherit' /> : (shared.save || 'Save')}
          </Button>
        </Box>
      </Box>
    </Drawer>
  )
}

export default SessionFormDrawer
