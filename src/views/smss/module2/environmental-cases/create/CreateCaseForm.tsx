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
import { Leaf } from 'lucide-react'

import { createCaseAction } from '@/server/actions/environmentalActions'
import { getTemplates } from '@/services/operations-safety-services/environmental'
import type { EnvironmentalTemplateListItemDTO } from '@/services/operations-safety-services/environmental'
import type { CaseFormEvents } from '../types/event-contracts'
import { useEnvironmentalTranslations } from '@/hooks/useEnvironmentalTranslations'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

// ─── Static type (shape never changes, only messages change) ─────────────────
type CreateCaseFormValues = {
  templateId: string
  location: string
  locationAr: string
  description: string
  descriptionAr: string
}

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
        background: 'linear-gradient(135deg, var(--mui-palette-success-light), var(--mui-palette-success-dark))',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: '0 4px 12px rgba(var(--mui-palette-success-mainChannel) / 0.3)'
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

// ─── Component ────────────────────────────────────────────────────────────────

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  ssrTemplates?: EnvironmentalTemplateListItemDTO[]
  onSuccess?: CaseFormEvents['onSuccess']
}

const CreateCaseForm = ({ open, setOpen, ssrTemplates = [], onSuccess }: Props) => {
  const { lang } = useParams() as { lang: 'ar' | 'en' }
  const isAr = lang === 'ar'
  const t = useEnvironmentalTranslations()
  const val = t?.validation

  // Build schema with translated messages — recreated when t changes
  const CreateCaseSchema = v.object({
    templateId: v.pipe(v.string(), v.minLength(1, val?.templateRequired ?? 'Template is required')),
    location: v.pipe(v.string(), v.minLength(1, val?.locationRequired ?? 'Location (EN) is required')),
    locationAr: v.pipe(v.string(), v.minLength(1, val?.locationArRequired ?? 'Location (AR) is required')),
    description: v.pipe(v.string(), v.minLength(1, val?.descriptionRequired ?? 'Description (EN) is required')),
    descriptionAr: v.pipe(v.string(), v.minLength(1, val?.descriptionArRequired ?? 'Description (AR) is required'))
  })

  const [templates, setTemplates] = useState<EnvironmentalTemplateListItemDTO[]>(ssrTemplates)
  const [selectedTemplate, setSelectedTemplate] = useState<EnvironmentalTemplateListItemDTO | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)

  // Client-side fallback: fetch templates only if SSR returned empty
  useEffect(() => {
    if (open && ssrTemplates.length === 0) {
      getTemplates()
        .then(setTemplates)
        .catch(() => {})
    } else if (ssrTemplates.length > 0) {
      setTemplates(ssrTemplates)
    }
  }, [open, ssrTemplates])

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<CreateCaseFormValues>({
    resolver: valibotResolver(CreateCaseSchema),
    defaultValues: { templateId: '', location: '', locationAr: '', description: '', descriptionAr: '' }
  })

  useEffect(() => {
    if (open) {
      reset({ templateId: '', location: '', locationAr: '', description: '', descriptionAr: '' })
      setSelectedTemplate(null)
      setSubmitError(null)
    }
  }, [open, reset])

  const handleClose = () => {
    if (!isSubmitting) setOpen(false)
  }

  const onSubmit = async (data: CreateCaseFormValues) => {
    setSubmitError(null)
    try {
      const result = await createCaseAction({
        templateId: data.templateId,
        location: data.location,
        locationAr: data.locationAr,
        description: data.description,
        descriptionAr: data.descriptionAr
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
            background: 'linear-gradient(135deg, var(--mui-palette-success-light), var(--mui-palette-success-dark))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: '0 4px 12px rgba(var(--mui-palette-success-mainChannel) / 0.35)'
          }}
        >
          <Leaf size={24} color='white' />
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
            {/* Section 1: Template */}
            <Box sx={{ mb: 4 }}>
              <SectionHeader
                icon='ri-file-list-3-line'
                title={t.form.sections.templateTitle}
                subtitle={t.form.sections.templateSubtitle}
              />
              <Grid container spacing={3}>
                <Grid size={{ xs: 12 }}>
                  <Controller
                    name='templateId'
                    control={control}
                    render={({ field: { value, onChange } }) => (
                      <Autocomplete
                        options={templates}
                        // Data localization — select correct field by locale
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
                                {isAr ? opt.caseTypeNameAr : opt.caseTypeName}
                                {' · '}
                                {opt.requirements.length} {t.form.templatePreview.autoRequirements}
                              </Typography>
                            </Box>
                          </li>
                        )}
                        renderInput={params => (
                          <TextField
                            {...params}
                            fullWidth
                            label={t.form.fields.template}
                            error={!!errors.templateId}
                            helperText={errors.templateId?.message}
                            sx={fieldSx}
                          />
                        )}
                      />
                    )}
                  />
                </Grid>

                {/* Template preview */}
                {selectedTemplate && (
                  <Grid size={{ xs: 12 }}>
                    <Box
                      sx={{
                        p: 2.5,
                        borderRadius: '12px',
                        bgcolor: 'success.lighter',
                        border: '1px solid',
                        borderColor: 'success.light',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2
                      }}
                    >
                      <i
                        className='ri-information-line'
                        style={{ fontSize: 18, color: 'var(--mui-palette-success-dark)' }}
                      />
                      <Box>
                        <Typography variant='body2' fontWeight={600} color='success.dark'>
                          {isAr ? selectedTemplate.nameAr : selectedTemplate.name}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, mt: 0.5, flexWrap: 'wrap' }}>
                          <Chip
                            size='small'
                            label={isAr ? selectedTemplate.caseTypeNameAr : selectedTemplate.caseTypeName}
                            sx={{ height: 20, fontSize: '0.72rem', bgcolor: 'success.light', color: 'success.dark' }}
                          />
                          <Chip
                            size='small'
                            label={`${selectedTemplate.requirements.length} ${t.form.templatePreview.autoRequirements}`}
                            sx={{ height: 20, fontSize: '0.72rem', bgcolor: 'info.lighter', color: 'info.dark' }}
                          />
                        </Box>
                      </Box>
                    </Box>
                  </Grid>
                )}
              </Grid>
            </Box>

            {/* Section 2: Location & Description */}
            <Box sx={{ mb: 4 }}>
              <SectionHeader
                icon='ri-map-pin-line'
                title={t.form.sections.locationTitle}
                subtitle={t.form.sections.locationSubtitle}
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
                        label={t.form.fields.locationEn}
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
                        label={t.form.fields.locationAr}
                        error={!!errors.locationAr}
                        helperText={errors.locationAr?.message}
                        sx={{ ...fieldSx, '& .MuiOutlinedInput-input': { direction: 'rtl' } }}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='description'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        multiline
                        rows={3}
                        label={t.form.fields.descriptionEn}
                        error={!!errors.description}
                        helperText={errors.description?.message}
                        sx={{ ...fieldSx, '& .MuiOutlinedInput-input': { direction: 'ltr' } }}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='descriptionAr'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        multiline
                        rows={3}
                        label={t.form.fields.descriptionAr}
                        error={!!errors.descriptionAr}
                        helperText={errors.descriptionAr?.message}
                        sx={{ ...fieldSx, '& .MuiOutlinedInput-input': { direction: 'rtl' } }}
                      />
                    )}
                  />
                </Grid>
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
                {t.form.actions.cancel}
              </Button>
              <PermissionGate permission={PERMISSIONS.ENVIRONMENTAL.CREATE}>
                <Button
                  type='submit'
                  variant='contained'
                  color='success'
                  disabled={isSubmitting}
                  startIcon={
                    isSubmitting ? <CircularProgress size={16} color='inherit' /> : <i className='ri-add-line' />
                  }
                  sx={{ borderRadius: '10px', px: 4, py: 1.5, fontWeight: 600 }}
                >
                  {isSubmitting ? t.form.actions.creating : t.form.actions.create}
                </Button>
              </PermissionGate>
            </Box>
          </form>
        </Box>
      </DialogContent>
    </Dialog>
  )
}

export default CreateCaseForm
