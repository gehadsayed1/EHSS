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
  InputLabel
} from '@mui/material'
import { toast } from 'react-hot-toast'

import { useDictionary } from '@/contexts/DictionaryContext'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { createSession, getSessionById, updateSession } from '@/services/training/sessions'
import { getProgramsList } from '@/services/training/programs'
import { getPlansList } from '@/services/training/plans'
import { getTrainingCoordinatorUsers, getUsers } from '@/services/usersService'
import type { User } from '@/services/usersService'
import { getExternalEntitiesAll } from '@/services/externalEntitesServices'
import type { CreateSessionRequest, TrainingSession } from '@/types/training'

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
  employeeIds: [] as string[]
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
    employeeIds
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

      if (editingSessionId) {
        await updateSession(editingSessionId, model)
        toast.success(t.updateSuccess || 'Session updated successfully')
      } else {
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
                  <MenuItem value=''>{t.selectProgramPlaceholder || '-- Select program --'}</MenuItem>
                  {programs.map(p => {
                    const label =
                      (locale === 'ar' ? p.nameAr?.trim() || p.name?.trim() : p.name?.trim() || p.nameAr?.trim()) ||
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
                  label={t.plan || 'Training Plan'}
                  sx={fieldSx}
                  suppressHydrationWarning
                >
                  <MenuItem value=''>{t.selectPlanPlaceholder || '-- No plan --'}</MenuItem>
                  {plans.map(p => (
                    <MenuItem key={p.id} value={p.id}>
                      {locale === 'ar' ? p.titleAr || p.title || p.year : p.title || p.year}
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
            <TextField
              fullWidth
              label={t.locationEnLabel || 'Location (English)'}
              sx={fieldSx}
              suppressHydrationWarning
              {...register('location')}
            />
            <TextField
              fullWidth
              label={t.locationArLabel || 'Location (Arabic)'}
              sx={fieldSx}
              suppressHydrationWarning
              {...register('locationAr')}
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
                <TextField
                  {...field}
                  select
                  fullWidth
                  label={t.trainerWithRoleLabel || 'Trainer (Training Coordinator)'}
                  sx={fieldSx}
                  suppressHydrationWarning
                >
                  <MenuItem value=''>{t.selectTrainerPlaceholder || '-- Select trainer --'}</MenuItem>
                  {coordinatorUsers.map(u => (
                    <MenuItem key={u.id} value={u.id}>
                      {locale === 'ar' ? u.fullNameAr || u.fullName : u.fullName || u.fullNameAr}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />

            {externalEntities.length > 0 && (
              <TextField
                select
                fullWidth
                value={selectedExternalEntityId}
                label={t.externalProviderLabel || 'External training provider (optional)'}
                sx={fieldSx}
                suppressHydrationWarning
                onChange={e => {
                  const id = e.target.value
                  const ent = externalEntities.find((x: any) => String(x.id) === id)
                  const name = ent ? (ent.name ?? ent.nameEn ?? ent.title ?? '') : ''
                  const nameAr = ent ? (ent.nameAr ?? ent.titleAr ?? '') : ''

                  setValue('externalTrainerName', name, { shouldDirty: true })
                  setValue('externalTrainerNameAr', nameAr, { shouldDirty: true })
                }}
              >
                <MenuItem value=''>{t.selectExternalEntityPlaceholder || '-- Pick from list --'}</MenuItem>
                {externalEntities.map((ent: any) => {
                  const label =
                    (locale === 'ar'
                      ? ent.nameAr ?? ent.name ?? ent.titleAr ?? ent.title
                      : ent.name ?? ent.nameEn ?? ent.title ?? ent.nameAr) || String(ent.id)

                  return (
                    <MenuItem key={ent.id} value={String(ent.id)}>
                      {label}
                    </MenuItem>
                  )
                })}
              </TextField>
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
                <FormControl fullWidth>
                  <InputLabel>{t.selectParticipantsLabel || 'Select participants'}</InputLabel>
                  <Select
                    {...field}
                    multiple
                    input={<OutlinedInput label={t.selectParticipantsLabel || 'Select participants'} />}
                    renderValue={(selected: string[]) => (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {selected.map(id => {
                          const u = allUsers.find(x => x.id === id)

                          const label = u
                            ? locale === 'ar'
                              ? u.fullNameAr || u.fullName || u.email
                              : u.fullName || u.fullNameAr || u.email
                            : id

                          return <Chip key={id} label={label} size='small' />
                        })}
                      </Box>
                    )}
                    sx={{ borderRadius: '8px' }}
                    suppressHydrationWarning
                  >
                    {allUsers.map(u => (
                      <MenuItem key={u.id} value={u.id}>
                        {locale === 'ar' ? u.fullNameAr || u.fullName || u.email : u.fullName || u.fullNameAr || u.email}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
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
