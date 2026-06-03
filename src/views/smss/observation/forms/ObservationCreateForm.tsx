'use client'

import { useEffect, useState } from 'react'

import { useParams } from 'next/navigation'

import {
  Dialog, DialogContent, Grid, TextField, Button, Box, Divider,
  Autocomplete, Typography, Alert, CircularProgress, FormControl, FormHelperText
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'
import { Eye } from 'lucide-react'

import { createObservationAction } from '@/server/actions/observationActions'
import { generateObservationNumber } from '@/services/observationService'
import { OBSERVATION_TYPES } from '../constants/observationConstants'
import { useObservationTranslations } from '@/hooks/useObservationTranslations'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import type { Department } from '@/server/queries/lookupQueries'
import type { Site } from '@/services/sitesService'

type CreateObservationFormValues = {
  type: number
  departmentId: string
  siteId: string
  description: string
  descriptionAr: string
  reporterSignature: string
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
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3, pb: 2, borderBottom: '1.5px solid', borderColor: 'divider' }}>
    <Box sx={{ width: 38, height: 38, borderRadius: '12px', background: 'linear-gradient(135deg, var(--mui-palette-info-light), var(--mui-palette-info-dark))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 12px rgba(var(--mui-palette-info-mainChannel) / 0.3)' }}>
      <i className={icon} style={{ fontSize: 17, color: 'white' }} />
    </Box>
    <Box>
      <Typography variant='subtitle1' fontWeight={700} color='text.primary' sx={{ lineHeight: 1.2 }}>{title}</Typography>
      <Typography variant='caption' color='text.secondary'>{subtitle}</Typography>
    </Box>
  </Box>
)

interface Props {
  open: boolean
  setOpen: (open: boolean) => void
  ssrDepartments?: Department[]
  ssrSites?: Site[]
  onSuccess?: () => void
}

const ObservationCreateForm = ({ open, setOpen, ssrDepartments = [], ssrSites = [], onSuccess }: Props) => {
  const { lang } = useParams() as { lang: 'ar' | 'en' }
  const isAr = lang === 'ar'
  const t = useObservationTranslations()
  const val = t?.validation

  const CreateSchema = v.object({
    type: v.pipe(v.number(), v.minValue(0, val?.typeRequired ?? 'Type is required')),
    departmentId: v.pipe(v.string(), v.minLength(1, val?.locationRequired ?? 'Department is required')),
    siteId: v.pipe(v.string(), v.minLength(1, val?.locationRequired ?? 'Site is required')),
    description: v.pipe(v.string(), v.minLength(1, val?.descriptionRequired ?? 'Description is required')),
    descriptionAr: v.pipe(v.string()),
    reporterSignature: v.pipe(v.string(), v.minLength(1, val?.signatureRequired ?? 'Signature is required'))
  })

  const [departments] = useState<Department[]>(ssrDepartments)
  const [sites] = useState<Site[]>(ssrSites)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [obsNumber, setObsNumber] = useState<string | null>(null)

  const {
    control, handleSubmit, reset,
    formState: { errors, isSubmitting }
  } = useForm<CreateObservationFormValues>({
    resolver: valibotResolver(CreateSchema),
    defaultValues: { type: 0, departmentId: '', siteId: '', description: '', descriptionAr: '', reporterSignature: '' }
  })

  useEffect(() => {
    if (open) {
      reset({ type: 0, departmentId: '', siteId: '', description: '', descriptionAr: '', reporterSignature: '' })
      setSubmitError(null)
      setObsNumber(null)
      generateObservationNumber().then(res => setObsNumber(res.number)).catch(() => {})
    }
  }, [open, reset])

  const handleClose = () => { if (!isSubmitting) setOpen(false) }

  const onSubmit = async (data: CreateObservationFormValues) => {
    setSubmitError(null)

    try {
      const dept = departments.find(d => d.id === data.departmentId)
      const site = sites.find(s => s.id === data.siteId)
      const location = `${dept?.name ?? ''}/${site?.name ?? ''}`
      const locationAr = `${dept?.nameAr ?? dept?.name ?? ''}/${site?.nameAr ?? site?.name ?? ''}`

      const result = await createObservationAction({
        type: data.type,
        location,
        locationAr,
        description: data.description,
        descriptionAr: data.descriptionAr || null,
        reporterSignature: data.reporterSignature
      })

      if (!result.success) {
        setSubmitError(result.error || (t?.form?.errors?.createFailed ?? 'Failed to create observation'))
        
return
      }

      onSuccess?.()
      handleClose()
    } catch {
      setSubmitError(t?.form?.errors?.unexpectedError ?? 'An unexpected error occurred')
    }
  }

  const typeOptions = OBSERVATION_TYPES.map(ot => ({
    value: ot.value,
    label: isAr ? ot.labelAr : ot.labelEn,
    icon: ot.icon
  }))

  return (
    <Dialog fullWidth open={open} onClose={handleClose} maxWidth='md' scroll='body'
      PaperProps={{ sx: { borderRadius: '16px', overflow: 'hidden', bgcolor: 'background.paper' } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, p: 4, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ width: 50, height: 50, borderRadius: '14px', background: 'linear-gradient(135deg, var(--mui-palette-info-light), var(--mui-palette-info-dark))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 12px rgba(var(--mui-palette-info-mainChannel) / 0.35)' }}>
          <Eye size={24} color='white' />
        </Box>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant='h5' fontWeight={700} sx={{ lineHeight: 1.2 }}>
            {t?.form?.createTitle ?? 'New Observation'}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }}>
            {t?.form?.createSubtitle ?? 'Report a hazard, incident, suggestion, or feedback'}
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
            {obsNumber && (
              <Box sx={{ mb: 4, p: 2, borderRadius: '10px', bgcolor: 'info.lighter', border: '1px solid', borderColor: 'info.light', display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <i className='ri-file-list-line' style={{ fontSize: 18, color: 'var(--mui-palette-info-dark)' }} />
                <Box>
                  <Typography variant='caption' color='text.secondary' fontWeight={600}>Observation #</Typography>
                  <Typography variant='body1' fontWeight={700} color='info.dark' sx={{ fontFamily: 'monospace' }}>{obsNumber}</Typography>
                </Box>
              </Box>
            )}

            {/* Type Selection */}
            <Box sx={{ mb: 4 }}>
              <SectionHeader icon='ri-list-settings-line' title={t?.form?.sections?.typeSection ?? 'Observation Type'} subtitle={t?.form?.sections?.typeSubtitle ?? 'Select the type of observation'} />
              <Grid container spacing={3}>
                <Grid size={{ xs: 12 }}>
                  <Controller name='type' control={control} render={({ field: { value, onChange } }) => (
                    <Autocomplete
                      options={typeOptions}
                      getOptionLabel={o => o.label}
                      getOptionKey={o => String(o.value)}
                      value={typeOptions.find(o => o.value === value) || null}
                      onChange={(_, newVal) => { onChange(newVal ? newVal.value : 0) }}
                      renderOption={(props, opt) => (
                        <li {...props} key={opt.value}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <i className={opt.icon} style={{ fontSize: 16, opacity: 0.7 }} />
                            <Typography variant='body2' fontWeight={600}>{opt.label}</Typography>
                          </Box>
                        </li>
                      )}
                      renderInput={params => (
                        <TextField {...params} fullWidth label={t?.form?.fields?.observationType ?? 'Observation Type'} error={!!errors.type} helperText={errors.type?.message} sx={fieldSx} />
                      )}
                    />
                  )} />
                </Grid>
              </Grid>
            </Box>

            <Divider sx={{ mb: 4 }} />

            {/* Location */}
            <Box sx={{ mb: 4 }}>
              <SectionHeader icon='ri-map-pin-line' title={t?.form?.sections?.locationSection ?? 'Location'} subtitle={t?.form?.sections?.locationSubtitle ?? 'Select department and site'} />
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller name='departmentId' control={control} render={({ field: { value, onChange } }) => (
                    <Autocomplete
                      options={departments}
                      getOptionKey={opt => opt.id}
                      getOptionLabel={opt => (isAr ? opt.nameAr || opt.name : opt.name)}
                      value={departments.find(d => d.id === value) || null}
                      onChange={(_, newVal) => onChange(newVal ? newVal.id : '')}
                      renderInput={params => (
                        <TextField {...params} fullWidth label={t?.form?.fields?.department ?? 'Department'} error={!!errors.departmentId} helperText={errors.departmentId?.message} sx={fieldSx} />
                      )}
                    />
                  )} />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller name='siteId' control={control} render={({ field: { value, onChange } }) => (
                    <Autocomplete
                      options={sites}
                      getOptionKey={opt => opt.id}
                      getOptionLabel={opt => (isAr ? opt.nameAr || opt.name : opt.name)}
                      value={sites.find(s => s.id === value) || null}
                      onChange={(_, newVal) => onChange(newVal ? newVal.id : '')}
                      renderInput={params => (
                        <TextField {...params} fullWidth label={t?.form?.fields?.site ?? 'Site / Location'} error={!!errors.siteId} helperText={errors.siteId?.message} sx={fieldSx} />
                      )}
                    />
                  )} />
                </Grid>
              </Grid>
            </Box>

            <Divider sx={{ mb: 4 }} />

            {/* Description */}
            <Box sx={{ mb: 4 }}>
              <SectionHeader icon='ri-file-text-line' title={t?.form?.sections?.descriptionSection ?? 'Description'} subtitle={t?.form?.sections?.descriptionSubtitle ?? 'Provide details about this observation'} />
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller name='description' control={control} render={({ field }) => (
                    <TextField {...field} fullWidth multiline minRows={3} label={t?.form?.fields?.description ?? 'Description (English)'} error={!!errors.description} helperText={errors.description?.message} sx={{ ...fieldSx, '& .MuiOutlinedInput-input': { direction: 'ltr' } }} />
                  )} />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller name='descriptionAr' control={control} render={({ field }) => (
                    <TextField {...field} fullWidth multiline minRows={3} label={t?.form?.fields?.descriptionAr ?? 'Description (Arabic)'} error={!!errors.descriptionAr} helperText={errors.descriptionAr?.message} sx={{ ...fieldSx, '& .MuiOutlinedInput-input': { direction: 'rtl' } }} />
                  )} />
                </Grid>
              </Grid>
            </Box>

            <Divider sx={{ mb: 4 }} />

            {/* Signature */}
            <Box sx={{ mb: 4 }}>
              <SectionHeader icon='ri-edit-line' title={t?.form?.sections?.signatureSection ?? 'Reporter Signature'} subtitle={t?.form?.sections?.signatureSubtitle ?? 'Sign to confirm the accuracy of this report'} />
              <Grid container spacing={3}>
                <Grid size={{ xs: 12 }}>
                  <Controller name='reporterSignature' control={control} render={({ field: { value, onChange } }) => (
                    <FormControl error={!!errors.reporterSignature} fullWidth>
                      <SignaturePadField value={value} onChange={onChange} label={t?.form?.fields?.reporterSignature ?? 'Signature'} />
                      {errors.reporterSignature?.message && (
                        <FormHelperText>{errors.reporterSignature.message}</FormHelperText>
                      )}
                    </FormControl>
                  )} />
                </Grid>
              </Grid>
            </Box>

            <Divider sx={{ mb: 3 }} />

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
              <Button type='button' variant='outlined' color='secondary' onClick={handleClose} disabled={isSubmitting}
                sx={{ borderRadius: '10px', px: 4, py: 1.5, fontWeight: 600 }}>
                {t?.form?.actions?.cancel ?? 'Cancel'}
              </Button>
              <Button type='submit' variant='contained' color='info' disabled={isSubmitting}
                startIcon={isSubmitting ? <CircularProgress size={16} color='inherit' /> : <i className='ri-send-plane-line' />}
                sx={{ borderRadius: '10px', px: 4, py: 1.5, fontWeight: 600 }}>
                {isSubmitting ? (t?.form?.actions?.creating ?? 'Submitting...') : (t?.form?.actions?.create ?? 'Submit Report')}
              </Button>
            </Box>
          </form>
        </Box>
      </DialogContent>
    </Dialog>
  )
}

export default ObservationCreateForm
