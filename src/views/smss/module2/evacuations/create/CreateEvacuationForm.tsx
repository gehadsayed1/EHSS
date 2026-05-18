'use client'

import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  Grid,
  TextField,
  Button,
  Box,
  Divider,
  Autocomplete,
  Typography,
  Alert,
  CircularProgress,
  FormControlLabel,
  Switch
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'
import { useParams } from 'next/navigation'

import { createEvacuationAction } from '@/server/actions/evacuationActions'
import type { TeamAssignmentDto } from '../types/evacuation-contracts'
import { useEvacuationTranslations } from '@/hooks/useEvacuationTranslations'

// ─── Field style ──────────────────────────────────────────────────────────────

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

const SectionHeader = ({ icon, title, subtitle }: { icon: string; title: string; subtitle: string }) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 2,
      mb: 3,
      pb: 2,
      borderBottom: '1.5px solid',
      borderColor: 'divider'
    }}
  >
    <Box
      sx={{
        width: 38,
        height: 38,
        borderRadius: '12px',
        background: 'linear-gradient(135deg, var(--mui-palette-warning-light), var(--mui-palette-warning-dark))',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: '0 4px 12px rgba(var(--mui-palette-warning-mainChannel) / 0.3)'
      }}
    >
      <i className={icon} style={{ fontSize: 17, color: 'white' }} />
    </Box>
    <Box>
      <Typography variant='subtitle1' fontWeight={700} color='text.primary' sx={{ lineHeight: 1.2 }}>
        {title}
      </Typography>
      <Typography variant='caption' color='text.secondary'>
        {subtitle}
      </Typography>
    </Box>
  </Box>
)

// ─── Form values ──────────────────────────────────────────────────────────────

type CreateEvacuationFormValues = {
  type: string
  location: string
  description: string
  scheduledDate: string
  targetTimeMinutes: string
  teamMemberIds: string[]
  teamMemberRoles: string[]
}

// ─── Component ────────────────────────────────────────────────────────────────

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  ssrTeamAssignments?: TeamAssignmentDto[]
  onSuccess?: () => void
}

const CreateEvacuationForm = ({ open, setOpen, ssrTeamAssignments = [], onSuccess }: Props) => {
  const { lang } = useParams() as { lang: 'ar' | 'en' }
  const isAr = lang === 'ar'
  const t = useEvacuationTranslations()
  const val = t?.form?.validation

  const CreateEvacuationSchema = v.object({
    type: v.pipe(v.string(), v.minLength(1, val?.typeRequired ?? 'Type is required')),
    location: v.pipe(v.string(), v.minLength(1, val?.locationRequired ?? 'Location is required')),
    description: v.pipe(v.string(), v.minLength(1, val?.descriptionRequired ?? 'Description is required')),
    scheduledDate: v.pipe(v.string(), v.minLength(1, val?.scheduledDateRequired ?? 'Scheduled date is required')),
    targetTimeMinutes: v.string(),
    teamMemberIds: v.array(v.string()),
    teamMemberRoles: v.array(v.string())
  })

  const [submitError, setSubmitError] = useState<string | null>(null)
  const [selectedMembers, setSelectedMembers] = useState<TeamAssignmentDto[]>([])

  const TYPE_OPTIONS = [
    { value: '0', label: t.type.drill },
    { value: '1', label: t.type.actual }
  ]

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting }
  } = useForm<CreateEvacuationFormValues>({
    resolver: valibotResolver(CreateEvacuationSchema),
    defaultValues: {
      type: '',
      location: '',
      description: '',
      scheduledDate: '',
      targetTimeMinutes: '',
      teamMemberIds: [],
      teamMemberRoles: []
    }
  })

  const watchedType = watch('type')
  const isDrill = watchedType === '0'

  useEffect(() => {
    if (open) {
      reset({
        type: '',
        location: '',
        description: '',
        scheduledDate: '',
        targetTimeMinutes: '',
        teamMemberIds: [],
        teamMemberRoles: []
      })
      setSelectedMembers([])
      setSubmitError(null)
    }
  }, [open, reset])

  const handleClose = () => {
    if (!isSubmitting) setOpen(false)
  }

  const onSubmit = async (data: CreateEvacuationFormValues) => {
    setSubmitError(null)
    try {
      const result = await createEvacuationAction({
        type: Number(data.type),
        location: data.location,
        description: data.description,
        scheduledDate: data.scheduledDate,
        targetTimeMinutes: data.targetTimeMinutes ? Number(data.targetTimeMinutes) : 0,
        teamMemberIds: selectedMembers.map(m => m.userId),
        teamMemberRoles: selectedMembers.map(m => m.roleName)
      })

      if (!result.success) {
        setSubmitError(result.error || t.form.errors.createFailed)
        return
      }

      onSuccess?.()
      handleClose()
    } catch {
      setSubmitError(t.form.errors.unexpectedError)
    }
  }

  const activeAssignments = ssrTeamAssignments.filter(a => a.isActive)

  return (
    <Dialog
      fullWidth
      open={open}
      onClose={handleClose}
      maxWidth='md'
      scroll='body'
      PaperProps={{ sx: { borderRadius: '16px', overflow: 'hidden', bgcolor: 'background.paper' } }}
    >
      {/* Dialog header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2,
          p: 4,
          borderBottom: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Box
          sx={{
            width: 50,
            height: 50,
            borderRadius: '14px',
            background: 'linear-gradient(135deg, var(--mui-palette-warning-light), var(--mui-palette-warning-dark))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: '0 4px 12px rgba(var(--mui-palette-warning-mainChannel) / 0.35)'
          }}
        >
          <i className='ri-run-line' style={{ fontSize: 24, color: 'white' }} />
        </Box>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant='h5' fontWeight={700} sx={{ lineHeight: 1.2 }}>
            {t.form.createTitle}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }}>
            {t.form.createSubtitle}
          </Typography>
        </Box>
      </Box>

      <DialogContent sx={{ p: 0 }}>
        <Box sx={{ p: 4 }}>
          {submitError && (
            <Alert severity='error' sx={{ mb: 3, borderRadius: '10px' }} onClose={() => setSubmitError(null)}>
              {submitError}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Section 1: Basic Info */}
            <Box sx={{ mb: 4 }}>
              <SectionHeader
                icon='ri-information-line'
                title={t.form.sections.basicInfo}
                subtitle={t.form.sections.basicInfoSubtitle}
              />
              <Grid container spacing={3}>
                {/* Type */}
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='type'
                    control={control}
                    render={({ field: { value, onChange } }) => (
                      <Autocomplete
                        options={TYPE_OPTIONS}
                        getOptionLabel={opt => opt.label}
                        value={TYPE_OPTIONS.find(o => o.value === value) || null}
                        onChange={(_, newVal) => onChange(newVal ? newVal.value : '')}
                        renderInput={params => (
                          <TextField
                            {...params}
                            fullWidth
                            label={t.form.fields.type}
                            error={!!errors.type}
                            helperText={errors.type?.message}
                            sx={fieldSx}
                          />
                        )}
                      />
                    )}
                  />
                </Grid>

                {/* Scheduled Date */}
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='scheduledDate'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        type='datetime-local'
                        label={t.form.fields.scheduledDate}
                        error={!!errors.scheduledDate}
                        helperText={errors.scheduledDate?.message}
                        slotProps={{ inputLabel: { shrink: true } }}
                        sx={fieldSx}
                      />
                    )}
                  />
                </Grid>

                {/* Location */}
                <Grid size={{ xs: 12 }}>
                  <Controller
                    name='location'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label={t.form.fields.location}
                        error={!!errors.location}
                        helperText={errors.location?.message}
                        sx={fieldSx}
                      />
                    )}
                  />
                </Grid>

                {/* Description */}
                <Grid size={{ xs: 12 }}>
                  <Controller
                    name='description'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        multiline
                        rows={3}
                        label={t.form.fields.description}
                        error={!!errors.description}
                        helperText={errors.description?.message}
                        sx={fieldSx}
                      />
                    )}
                  />
                </Grid>

                {/* Target Time — only for drills */}
                {isDrill && (
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Controller
                      name='targetTimeMinutes'
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          type='number'
                          label={t.form.fields.targetTimeMinutes}
                          error={!!errors.targetTimeMinutes}
                          helperText={errors.targetTimeMinutes?.message}
                          slotProps={{ input: { inputProps: { min: 1 } } }}
                          sx={fieldSx}
                        />
                      )}
                    />
                  </Grid>
                )}
              </Grid>
            </Box>

            {/* Section 2: Team Members */}
            {activeAssignments.length > 0 && (
              <Box sx={{ mb: 4 }}>
                <SectionHeader
                  icon='ri-team-line'
                  title={t.form.sections.teamMembers}
                  subtitle={t.form.sections.teamMembersSubtitle}
                />
                <Autocomplete
                  multiple
                  options={activeAssignments}
                  getOptionLabel={opt => `${isAr ? opt.roleNameAr || opt.roleName : opt.roleName} — ${opt.userName}`}
                  value={selectedMembers}
                  onChange={(_, newVal) => setSelectedMembers(newVal)}
                  isOptionEqualToValue={(o, v) => o.id === v.id}
                  renderInput={params => (
                    <TextField {...params} fullWidth label={t.form.fields.teamMembers} sx={fieldSx} />
                  )}
                />
              </Box>
            )}

            <Divider sx={{ mb: 3 }} />

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
              <Button
                type='button'
                variant='outlined'
                color='secondary'
                onClick={handleClose}
                disabled={isSubmitting}
                sx={{ borderRadius: '10px', px: 4, py: 1.5, fontWeight: 600 }}
              >
                {t.form.actions.cancel}
              </Button>
              <Button
                type='submit'
                variant='contained'
                color='warning'
                disabled={isSubmitting}
                startIcon={
                  isSubmitting ? <CircularProgress size={16} color='inherit' /> : <i className='ri-add-line' />
                }
                sx={{ borderRadius: '10px', px: 4, py: 1.5, fontWeight: 600 }}
              >
                {isSubmitting ? t.form.actions.creating : t.form.actions.create}
              </Button>
            </Box>
          </form>
        </Box>
      </DialogContent>
    </Dialog>
  )
}

export default CreateEvacuationForm
