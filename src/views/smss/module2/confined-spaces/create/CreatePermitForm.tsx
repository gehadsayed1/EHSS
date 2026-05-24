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
  Chip
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'
import { useParams } from 'next/navigation'
import { DoorOpen } from 'lucide-react'

import { createPermitAction } from '@/server/actions/confinedSpaceActions'
import { getTemplates } from '@/services/operations-safety-services/confinedSpace'
import type { ConfinedSpaceTemplateListItemDTO } from '@/services/operations-safety-services/confinedSpace'
import type { PermitFormEvents } from '../types/event-contracts'
import { useConfinedSpaceTranslations } from '@/hooks/useConfinedSpaceTranslations'

type CreatePermitFormValues = {
  templateId: string
  location: string
  locationAr: string
  boundaries: string
  boundariesAr: string
  startDate: string
  endDate: string
  supervisorId: string
  safetySupervisorId: string
  workerIds: string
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

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  ssrTemplates?: ConfinedSpaceTemplateListItemDTO[]
  onSuccess?: PermitFormEvents['onSuccess']
}

const CreatePermitForm = ({ open, setOpen, ssrTemplates = [], onSuccess }: Props) => {
  const { lang } = useParams() as { lang: 'ar' | 'en' }
  const isAr = lang === 'ar'
  const t = useConfinedSpaceTranslations()
  const val = t?.validation

  const CreatePermitSchema = v.object({
    templateId: v.pipe(v.string(), v.minLength(1, val?.templateRequired ?? 'Template is required')),
    location: v.pipe(v.string(), v.minLength(1, val?.locationRequired ?? 'Location (EN) is required')),
    locationAr: v.pipe(v.string(), v.minLength(1, val?.locationArRequired ?? 'Location (AR) is required')),
    boundaries: v.pipe(v.string()),
    boundariesAr: v.pipe(v.string()),
    startDate: v.pipe(v.string(), v.minLength(1, val?.startDateRequired ?? 'Start date is required')),
    endDate: v.pipe(v.string(), v.minLength(1, val?.endDateRequired ?? 'End date is required')),
    supervisorId: v.pipe(v.string(), v.minLength(1, val?.supervisorRequired ?? 'Supervisor is required')),
    safetySupervisorId: v.pipe(v.string(), v.minLength(1, val?.safetySupervisorRequired ?? 'Safety supervisor is required')),
    workerIds: v.pipe(v.string())
  })

  const [templates, setTemplates] = useState<ConfinedSpaceTemplateListItemDTO[]>(ssrTemplates)
  const [selectedTemplate, setSelectedTemplate] = useState<ConfinedSpaceTemplateListItemDTO | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<CreatePermitFormValues>({
    resolver: valibotResolver(CreatePermitSchema),
    defaultValues: {
      templateId: '',
      location: '',
      locationAr: '',
      boundaries: '',
      boundariesAr: '',
      startDate: '',
      endDate: '',
      supervisorId: '',
      safetySupervisorId: '',
      workerIds: ''
    }
  })

  useEffect(() => {
    if (open) {
      reset({
        templateId: '',
        location: '',
        locationAr: '',
        boundaries: '',
        boundariesAr: '',
        startDate: '',
        endDate: '',
        supervisorId: '',
        safetySupervisorId: '',
        workerIds: ''
      })
      setSelectedTemplate(null)
      setSubmitError(null)

      if (ssrTemplates.length === 0) {
        getTemplates()
          .then(setTemplates)
          .catch(() => {})
      } else {
        setTemplates(ssrTemplates)
      }
    }
  }, [open, reset, ssrTemplates])

  const handleClose = () => {
    if (!isSubmitting) setOpen(false)
  }

  const onSubmit = async (data: CreatePermitFormValues) => {
    setSubmitError(null)
    try {
      const workerIdsArray = data.workerIds
        ? data.workerIds.split(',').map(id => id.trim()).filter(Boolean)
        : []

      const result = await createPermitAction({
        templateId: data.templateId,
        location: data.location,
        locationAr: data.locationAr,
        boundaries: data.boundaries || undefined,
        boundariesAr: data.boundariesAr || undefined,
        startDate: data.startDate,
        endDate: data.endDate,
        supervisorId: data.supervisorId,
        safetySupervisorId: data.safetySupervisorId,
        workerIds: workerIdsArray
      })
      if (!result.success) {
        setSubmitError(result.error || (t?.form?.errors?.createFailed ?? 'Failed to create permit'))
        return
      }
      onSuccess?.()
      handleClose()
    } catch {
      setSubmitError(t?.form?.errors?.unexpectedError ?? 'An unexpected error occurred')
    }
  }

  return (
    <Dialog
      fullWidth
      open={open}
      onClose={handleClose}
      maxWidth='md'
      scroll='body'
      PaperProps={{ sx: { borderRadius: '16px', overflow: 'hidden', bgcolor: 'background.paper' } }}
    >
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
          <DoorOpen size={24} color='white' />
        </Box>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant='h5' fontWeight={700} sx={{ lineHeight: 1.2 }}>
            {t?.form?.createTitle ?? 'Create Confined Space Permit'}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }}>
            {t?.form?.createSubtitle ?? 'Fill in the permit details below'}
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
            {/* ─── 1. DURATION ─────────────────────────────────────────────── */}
            <Box sx={{ mb: 4 }}>
              <SectionHeader
                icon='ri-calendar-line'
                title={'Duration'}
                subtitle={'Set permit validity period'}
              />
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='startDate'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        type='date'
                        label={t?.form?.fields?.startDate ?? 'Start Date'}
                        error={!!errors.startDate}
                        helperText={errors.startDate?.message}
                        slotProps={{ inputLabel: { shrink: true } }}
                        sx={fieldSx}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='endDate'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        type='date'
                        label={t?.form?.fields?.endDate ?? 'End Date'}
                        error={!!errors.endDate}
                        helperText={errors.endDate?.message}
                        slotProps={{ inputLabel: { shrink: true } }}
                        sx={fieldSx}
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </Box>

            <Divider sx={{ mb: 4 }} />

            {/* ─── 3. LOCATION ───────────────────────────────────────────────── */}
            <Box sx={{ mb: 4 }}>
              <SectionHeader
                icon='ri-map-pin-line'
                title={t?.form?.sections?.locationTitle ?? 'Location'}
                subtitle={t?.form?.sections?.locationSubtitle ?? 'Enter permit location in both languages'}
              />
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='location'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label={t?.form?.fields?.locationEn ?? 'Location (English)'}
                        error={!!errors.location}
                        helperText={errors.location?.message}
                        sx={{ ...fieldSx, '& .MuiOutlinedInput-input': { direction: 'ltr' } }}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='locationAr'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label={t?.form?.fields?.locationAr ?? 'Location (Arabic)'}
                        error={!!errors.locationAr}
                        helperText={errors.locationAr?.message}
                        sx={{ ...fieldSx, '& .MuiOutlinedInput-input': { direction: 'rtl' } }}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='boundaries'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label={t?.form?.fields?.boundariesEn ?? 'Boundaries (English)'}
                        error={!!errors.boundaries}
                        helperText={errors.boundaries?.message}
                        sx={{ ...fieldSx, '& .MuiOutlinedInput-input': { direction: 'ltr' } }}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='boundariesAr'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label={t?.form?.fields?.boundariesAr ?? 'Boundaries (Arabic)'}
                        error={!!errors.boundariesAr}
                        helperText={errors.boundariesAr?.message}
                        sx={{ ...fieldSx, '& .MuiOutlinedInput-input': { direction: 'rtl' } }}
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </Box>

            <Divider sx={{ mb: 4 }} />

            {/* ─── 4. ASSIGNMENT ─────────────────────────────────────────────── */}
            <Box sx={{ mb: 4 }}>
              <SectionHeader
                icon='ri-team-line'
                title={t?.form?.sections?.assignmentTitle ?? 'Assignment'}
                subtitle={t?.form?.sections?.assignmentSubtitle ?? 'Assign responsible personnel'}
              />
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 4 }}>
                  <Controller
                    name='supervisorId'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label={t?.form?.fields?.supervisor ?? 'Supervisor'}
                        error={!!errors.supervisorId}
                        helperText={errors.supervisorId?.message}
                        sx={fieldSx}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                  <Controller
                    name='safetySupervisorId'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label={t?.form?.fields?.safetySupervisor ?? 'Safety Supervisor'}
                        error={!!errors.safetySupervisorId}
                        helperText={errors.safetySupervisorId?.message}
                        sx={fieldSx}
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </Box>

            <Divider sx={{ mb: 4 }} />

            {/* ─── 4. WORKERS ────────────────────────────────────────────────── */}
            <Box sx={{ mb: 4 }}>
              <SectionHeader
                icon='ri-user-line'
                title={'Workers'}
                subtitle={'Enter worker IDs as comma-separated values'}
              />
              <Grid container spacing={3}>
                <Grid size={{ xs: 12 }}>
                  <Controller
                    name='workerIds'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        multiline
                        rows={2}
                        label={t?.form?.fields?.workerIds ?? 'Worker IDs (comma separated)'}
                        placeholder='e.g. W001, W002, W003'
                        error={!!errors.workerIds}
                        helperText={errors.workerIds?.message}
                        sx={fieldSx}
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </Box>

            {/* ─── TEMPLATE SELECTION ────────────────────────────────────────── */}
            <Box sx={{ mb: 4 }}>
              <SectionHeader
                icon='ri-file-list-3-line'
                title={t?.form?.sections?.templateTitle ?? 'Template Selection'}
                subtitle={t?.form?.sections?.templateSubtitle ?? 'Template defines hazards, conditions, and safety requirements'}
              />
              <Grid container spacing={3}>
                <Grid size={{ xs: 12 }}>
                  <Controller
                    name='templateId'
                    control={control}
                    render={({ field: { value, onChange } }) => (
                      <Autocomplete
                        options={templates}
                        getOptionLabel={opt => (isAr ? opt.nameAr : opt.name)}
                        value={templates.find(tmpl => tmpl.id === value) || null}
                        onChange={(_, newVal) => {
                          onChange(newVal ? newVal.id : '')
                          setSelectedTemplate(newVal)
                        }}
                        renderOption={(props, opt) => (
                          <li {...props} key={opt.id}>
                            <Box>
                              <Typography variant='body2' fontWeight={600}>
                                {isAr ? opt.nameAr : opt.name}
                              </Typography>
                              <Typography variant='caption' color='text.secondary'>
                                {opt.hazards.length} {t?.form?.templatePreview?.autoHazards ?? 'hazards'}
                                {' · '}
                                {opt.entryConditions.length} {t?.form?.templatePreview?.autoConditions ?? 'conditions'}
                              </Typography>
                            </Box>
                          </li>
                        )}
                        renderInput={params => (
                          <TextField
                            {...params}
                            fullWidth
                            label={t?.form?.fields?.template ?? 'Template'}
                            error={!!errors.templateId}
                            helperText={errors.templateId?.message}
                            sx={fieldSx}
                          />
                        )}
                      />
                    )}
                  />
                </Grid>

                {selectedTemplate && (
                  <Grid size={{ xs: 12 }}>
                    <Box
                      sx={{
                        p: 2.5,
                        borderRadius: '12px',
                        bgcolor: 'warning.lighter',
                        border: '1px solid',
                        borderColor: 'warning.light',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2
                      }}
                    >
                      <i
                        className='ri-information-line'
                        style={{ fontSize: 18, color: 'var(--mui-palette-warning-dark)' }}
                      />
                      <Box>
                        <Typography variant='body2' fontWeight={600} color='warning.dark'>
                          {isAr ? selectedTemplate.nameAr : selectedTemplate.name}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, mt: 0.5, flexWrap: 'wrap' }}>
                          <Chip
                            size='small'
                            label={`${selectedTemplate.hazards.length} ${t?.form?.templatePreview?.autoHazards ?? 'hazards'}`}
                            sx={{ height: 20, fontSize: '0.72rem', bgcolor: 'warning.light', color: 'warning.dark' }}
                          />
                          <Chip
                            size='small'
                            label={`${selectedTemplate.entryConditions.length} ${t?.form?.templatePreview?.autoConditions ?? 'conditions'}`}
                            sx={{ height: 20, fontSize: '0.72rem', bgcolor: 'info.lighter', color: 'info.dark' }}
                          />
                        </Box>
                      </Box>
                    </Box>
                  </Grid>
                )}
              </Grid>
            </Box>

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
                {t?.form?.actions?.cancel ?? 'Cancel'}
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
                {isSubmitting ? (t?.form?.actions?.creating ?? 'Creating...') : (t?.form?.actions?.create ?? 'Create Permit')}
              </Button>
            </Box>
          </form>
        </Box>
      </DialogContent>
    </Dialog>
  )
}

export default CreatePermitForm
