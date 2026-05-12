'use client'

import { useState, useEffect, useMemo } from 'react'

import { useParams } from 'next/navigation'

import { Controller, useForm, useWatch } from 'react-hook-form'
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
  Autocomplete
} from '@mui/material'
import { toast } from 'react-hot-toast'

import { useDictionary } from '@/contexts/DictionaryContext'
import BilingualField from '@components/form/BilingualField'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { createSession, getSessionById, updateSession } from '@/services/training/sessions'
import { getProgramsList } from '@/services/training/programs'
import { getPlansList } from '@/services/training/plans'
import { getTrainingCoordinatorUsers, getUsers } from '@/services/usersService'
import type { User } from '@/services/usersService'
import { getExternalEntitiesAll } from '@/services/externalEntitesServices'
import type { CreateSessionRequest, TrainingSession, UpdateSessionRequest } from '@/types/training'

const DEFAULT_SESSION_FORM = {
  programId: '',
  planId: '',
  startDate: null as Date | null,
  endDate: null as Date | null,
  location: '',
  locationAr: '',
  onlineLink: '',
  trainerId: '',
  externalTrainerName: '',
  externalTrainerNameAr: '',
  plannedParticipants: 0,
  employeeIds: [] as string[],
  status: 0,
  recordingUrl: ''
}

const isoToDate = (value: string | undefined): Date | null => {
  if (!value) return null
  const d = new Date(value)

  return Number.isNaN(d.getTime()) ? null : d
}

const sessionToFormValues = (s: TrainingSession) => {
  // Detail endpoint returns participants nested under `attendances`; list endpoint may use `employeeIds`.
  const employeeIds =
    Array.isArray(s.attendances) && s.attendances.length > 0
      ? s.attendances.map(a => a.employeeId).filter(Boolean)
      : (s.employeeIds ?? [])

  return {
    ...DEFAULT_SESSION_FORM,
    programId: s.programId,
    planId: s.planId || '',
    startDate: isoToDate(s.startTime || s.startDate),
    endDate: isoToDate(s.endTime || s.endDate),
    location: s.location || '',
    locationAr: s.locationAr || '',
    onlineLink: s.onlineLink || '',
    trainerId: s.trainerId || '',
    externalTrainerName: s.externalTrainerName ?? '',
    externalTrainerNameAr: s.externalTrainerNameAr ?? '',
    plannedParticipants: s.plannedParticipants ?? s.capacity ?? 0,
    employeeIds,
    status: typeof s.status === 'number' ? s.status : Number(s.status) || 0,
    recordingUrl: s.recordingUrl ?? ''
  }
}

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

  // Lookup Data — TrainerId references Users with the TrainingCoordinator role,
  // employeeIds (participants) references all Users.
  const [programs, setPrograms] = useState<any[]>([])
  const [plans, setPlans] = useState<any[]>([])
  const [coordinatorUsers, setCoordinatorUsers] = useState<User[]>([])
  const [allUsers, setAllUsers] = useState<User[]>([])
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

  // Watch external trainer names to keep the external-entity select in sync with the form (e.g. on edit).
  const watchedExtName = useWatch({ control, name: 'externalTrainerName' })
  const watchedExtNameAr = useWatch({ control, name: 'externalTrainerNameAr' })

  const selectedExternalEntityId = useMemo(() => {
    if (!externalEntities.length) return ''

    const en = (watchedExtName ?? '').trim()
    const ar = (watchedExtNameAr ?? '').trim()

    if (!en && !ar) return ''

    const match = externalEntities.find((x: any) => {
      const xName = (x.name ?? x.nameEn ?? x.title ?? '').trim()
      const xNameAr = (x.nameAr ?? x.titleAr ?? '').trim()

      return (en && xName === en) || (ar && xNameAr === ar)
    })

    return match ? String(match.id) : ''
  }, [externalEntities, watchedExtName, watchedExtNameAr])

  useEffect(() => {
    if (!open) return

    const fetchLookups = async () => {
      try {
        const [progs, plns, coords, users, exts] = await Promise.allSettled([
          getProgramsList(),
          getPlansList(),
          getTrainingCoordinatorUsers(),
          getUsers(),
          getExternalEntitiesAll()
        ])

        if (progs.status === 'fulfilled') setPrograms(progs.value || [])
        if (plns.status === 'fulfilled') setPlans(plns.value || [])
        if (coords.status === 'fulfilled') setCoordinatorUsers(coords.value || [])
        if (users.status === 'fulfilled') setAllUsers(users.value || [])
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

      const startInstant = data.startDate as Date | null
      const endInstant = data.endDate as Date | null

      if (startInstant && endInstant && endInstant.getTime() < startInstant.getTime()) {
        toast.error(t.validationEndAfterStart || 'End date/time must be on or after start date/time')
        setSaving(false)

        return
      }

      const fmtIso = (date: Date | null) => (date ? date.toISOString() : '')

      // For regular text fields: trim, keep empty string
      const trimOrString = (v: unknown): string => {
        if (v == null || typeof v !== 'string') return ''

        return v.trim()
      }

      // For GUID fields: return null if empty/blank so the backend doesn't reject a non-GUID string
      const guidOrNull = (v: unknown): string | null => {
        if (v == null || typeof v !== 'string') return null
        const s = v.trim()

        return s === '' ? null : s
      }

      if (editingSessionId) {
        const updateModel: UpdateSessionRequest = {
          id: editingSessionId,
          startDate: fmtIso(data.startDate),
          endDate: fmtIso(data.endDate),
          startTime: fmtIso(data.startDate),
          endTime: fmtIso(data.endDate),
          location: trimOrString(data.location),
          locationAr: trimOrString(data.locationAr),
          onlineLink: trimOrString(data.onlineLink),
          trainerId: guidOrNull(data.trainerId),
          externalTrainerName: trimOrString(data.externalTrainerName),
          externalTrainerNameAr: trimOrString(data.externalTrainerNameAr),
          plannedParticipants: Number(data.plannedParticipants),
          status: Number(data.status) || 0,
          recordingUrl: String(data.recordingUrl ?? '')
        }

        await updateSession(editingSessionId, updateModel)
        toast.success(t.updateSuccess || 'Session updated successfully')
      } else {
        const model: CreateSessionRequest = {
          planId: guidOrNull(data.planId),
          programId: data.programId,
          startDate: fmtIso(data.startDate),
          endDate: fmtIso(data.endDate),
          startTime: fmtIso(data.startDate),
          endTime: fmtIso(data.endDate),
          location: trimOrString(data.location),
          locationAr: trimOrString(data.locationAr),
          onlineLink: trimOrString(data.onlineLink),
          trainerId: guidOrNull(data.trainerId),
          externalTrainerName: trimOrString(data.externalTrainerName),
          externalTrainerNameAr: trimOrString(data.externalTrainerNameAr),
          plannedParticipants: Number(data.plannedParticipants),
          employeeIds: Array.isArray(data.employeeIds) ? data.employeeIds : []
        }

        await createSession(model)
        toast.success(t.createSuccess || 'Session created successfully')
      }

      reset({ ...DEFAULT_SESSION_FORM })
      onClose()
      onRefresh()
    } catch (error) {
      console.error(error)
      toast.error(t.saveFailed || shared.error || 'Failed to save session')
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
      PaperProps={{ sx: { width: { xs: '100%', sm: 700, lg: 780 }, p: 0 } }}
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
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: '12px',
              bgcolor: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white'
            }}
          >
            <i className='ri-calendar-event-line' style={{ fontSize: 24 }} />
          </Box>
          <Box>
            <Typography variant='h5' fontWeight={700} sx={{ lineHeight: 1.2 }}>
              {editingSessionId ? t.editSession || 'Edit Session' : t.addNew || 'Add Session'}
            </Typography>
            <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }}>
              {editingSessionId
                ? t.formSubtitleEdit || 'Update this training session details'
                : t.formSubtitleAdd || 'Schedule a new training session and assign trainer & participants'}
            </Typography>
          </Box>
        </Box>
        <IconButton onClick={handleClose} disabled={saving} size='small'>
          <i className='ri-close-line' />
        </IconButton>
      </Box>

      {/* Form */}
      <Box
        component='form'
        onSubmit={handleSubmit(onSubmit)}
        sx={{ overflowY: 'auto', px: { xs: 3, sm: 5 }, py: 4, display: 'flex', flexDirection: 'column', gap: 4 }}
      >
        {/* Program & Plan */}
        <Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Controller
              name='programId'
              control={control}
              rules={{ required: t.validationProgramRequired || 'Program is required' }}
              render={({ field }) => (
                <Autocomplete
                  fullWidth
                  options={programs}
                  getOptionLabel={p =>
                    (locale === 'ar' ? p.nameAr?.trim() || p.name?.trim() : p.name?.trim() || p.nameAr?.trim()) ||
                    p.programNumber ||
                    '—'
                  }
                  isOptionEqualToValue={(opt, val) => opt.id === val.id}
                  value={programs.find(p => p.id === field.value) ?? null}
                  onChange={(_, newVal) => field.onChange(newVal?.id || '')}
                  noOptionsText={locale === 'ar' ? 'لا توجد نتائج' : 'No options'}
                  renderInput={params => (
                    <TextField
                      {...params}
                      label={t.program || 'Training Program'}
                      error={!!errors.programId}
                      helperText={errors.programId?.message as string}
                      sx={fieldSx}
                    />
                  )}
                />
              )}
            />

            <Controller
              name='planId'
              control={control}
              render={({ field }) => (
                <Autocomplete
                  fullWidth
                  options={plans}
                  getOptionLabel={p => (locale === 'ar' ? p.titleAr || p.title || p.year : p.title || p.year)}
                  isOptionEqualToValue={(opt, val) => opt.id === val.id}
                  value={plans.find(p => p.id === field.value) ?? null}
                  onChange={(_, newVal) => field.onChange(newVal?.id || '')}
                  noOptionsText={locale === 'ar' ? 'لا توجد نتائج' : 'No options'}
                  renderInput={params => (
                    <TextField
                      {...params}
                      label={t.plan || 'Training Plan'}
                      sx={fieldSx}
                    />
                  )}
                />
              )}
            />
          </Box>
        </Box>

        <Divider />

        {/* Date & Time */}
        <Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 3 }}>
            <Controller
              name='startDate'
              control={control}
              rules={{ required: t.validationStartRequired || 'Start date/time is required' }}
              render={({ field }) => (
                <AppReactDatepicker
                  selected={field.value}
                  onChange={(date: Date | null) => field.onChange(date)}
                  showTimeSelect
                  timeIntervals={15}
                  dateFormat='dd/MM/yyyy HH:mm'
                  popperPlacement='bottom-start'
                  customInput={
                    <TextField
                      fullWidth
                      label={t.startDateTimeLabel || 'Start date & time'}
                      error={!!errors.startDate}
                      helperText={errors.startDate?.message as string}
                      sx={fieldSx}
                      suppressHydrationWarning
                    />
                  }
                />
              )}
            />

            <Controller
              name='endDate'
              control={control}
              rules={{ required: t.validationEndRequired || 'End date/time is required' }}
              render={({ field }) => (
                <AppReactDatepicker
                  selected={field.value}
                  onChange={(date: Date | null) => field.onChange(date)}
                  showTimeSelect
                  timeIntervals={15}
                  dateFormat='dd/MM/yyyy HH:mm'
                  popperPlacement='bottom-end'
                  customInput={
                    <TextField
                      fullWidth
                      label={t.endDateTimeLabel || 'End date & time'}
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
        </Box>
        <Divider />

        {/* Location */}
        <Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <BilingualField
              label={t.locationLabel || t.locationEnLabel?.replace(' (English)', '') || 'Location'}
              enName='location'
              arName='locationAr'
              control={control}
              variant='outlined'
              fieldSx={fieldSx}
              defaultLang={(locale === 'ar' ? 'ar' : 'en') as 'ar' | 'en'}
            />
            <TextField
              fullWidth
              label={t.onlineMeetingLinkLabel || 'Online meeting link'}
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
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Controller
              name='trainerId'
              control={control}
              render={({ field }) => (
                <Autocomplete
                  fullWidth
                  options={coordinatorUsers}
                  getOptionLabel={u => (locale === 'ar' ? u.fullNameAr || u.fullName : u.fullName || u.fullNameAr)}
                  isOptionEqualToValue={(opt, val) => opt.id === val.id}
                  value={coordinatorUsers.find(u => u.id === field.value) ?? null}
                  onChange={(_, newVal) => field.onChange(newVal?.id || '')}
                  noOptionsText={locale === 'ar' ? 'لا توجد نتائج' : 'No options'}
                  renderInput={params => (
                    <TextField
                      {...params}
                      label={t.trainerWithRoleLabel || 'Trainer (Training Coordinator)'}
                      sx={fieldSx}
                    />
                  )}
                />
              )}
            />

            {externalEntities.length > 0 && (
              <Autocomplete
                fullWidth
                options={externalEntities}
                getOptionLabel={ent =>
                  (locale === 'ar'
                    ? ent.nameAr ?? ent.name ?? ent.titleAr ?? ent.title
                    : ent.name ?? ent.nameEn ?? ent.title ?? ent.nameAr) || String(ent.id)
                }
                isOptionEqualToValue={(opt, val) => String(opt.id) === val.id}
                value={externalEntities.find(ent => String(ent.id) === selectedExternalEntityId) ?? null}
                onChange={(_, newVal) => {
                  const ent = newVal
                  const name = ent ? (ent.name ?? ent.nameEn ?? ent.title ?? '') : ''
                  const nameAr = ent ? (ent.nameAr ?? ent.titleAr ?? '') : ''

                  setValue('externalTrainerName', name, { shouldDirty: true })
                  setValue('externalTrainerNameAr', nameAr, { shouldDirty: true })
                }}
                noOptionsText={locale === 'ar' ? 'لا توجد نتائج' : 'No options'}
                renderInput={params => (
                  <TextField
                    {...params}
                    label={t.externalProviderLabel || 'External training provider (optional)'}
                    sx={fieldSx}
                  />
                )}
              />
            )}
          </Box>
        </Box>

        <Divider />

        {/* Participants */}
        <Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Controller
              name='employeeIds'
              control={control}
              render={({ field }) => (
                <Autocomplete
                  multiple
                  fullWidth
                  options={allUsers}
                  getOptionLabel={u =>
                    locale === 'ar'
                      ? u.fullNameAr || u.fullName || u.email
                      : u.fullName || u.fullNameAr || u.email
                  }
                  isOptionEqualToValue={(opt, val) => opt.id === val.id}
                  value={allUsers.filter(u => (field.value || []).includes(u.id))}
                  onChange={(_, newVal) => field.onChange(newVal.map(u => u.id))}
                  noOptionsText={locale === 'ar' ? 'لا توجد نتائج' : 'No options'}
                  renderInput={params => (
                    <TextField
                      {...params}
                      label={t.selectParticipantsLabel || 'Select participants'}
                      sx={fieldSx}
                    />
                  )}
                  renderTags={(tagValue, getTagProps) =>
                    tagValue.map((option, index) => (
                      <Chip
                        label={
                          locale === 'ar'
                            ? option.fullNameAr || option.fullName || option.email
                            : option.fullName || option.fullNameAr || option.email
                        }
                        size='small'
                        {...getTagProps({ index })}
                        key={option.id}
                      />
                    ))
                  }
                />
              )}
            />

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
                required: t.validationPlannedRequired || 'Planned participants is required',
                min: { value: 1, message: t.validationPlannedMin || 'Must be greater than 0' }
              })}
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
            {saving ? <CircularProgress size={22} color='inherit' /> : shared.save || 'Save'}
          </Button>
        </Box>
      </Box>
    </Drawer>
  )
}

export default SessionFormDrawer
