'use client'

import { useEffect } from 'react'

import {
  Dialog,
  DialogContent,
  Grid,
  TextField,
  Button,
  Box,
  Divider,
  Typography,
  Alert,
  CircularProgress,
  Switch,
  FormControlLabel
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'
import { useParams } from 'next/navigation'
import { Tags } from 'lucide-react'

import { addWorkPermitsType, updateWorkPermitsType } from '@/services/operations-safety-services/workPermits'
import { useWorkPermitTranslations } from '@/hooks/useWorkPermitTranslations'

// ── Schema ───────────────────────────────────────────────────────────────────

const TypeSchema = v.object({
  id: v.optional(v.number()),
  name: v.pipe(v.string(), v.minLength(1, 'Name (EN) is required')),
  nameAr: v.pipe(v.string(), v.minLength(1, 'Name (AR) is required')),
  description: v.nullable(v.optional(v.string())),
  descriptionAr: v.nullable(v.optional(v.string())),
  displayOrder: v.pipe(v.number(), v.minValue(1, 'Must be 1 or more')),
  isActive: v.boolean()
})

type TypeFormValues = v.InferOutput<typeof TypeSchema>

export type ShowToastFn = (message: string, type?: 'success' | 'error' | 'info' | 'warning') => void

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  mode?: 'add' | 'edit'
  initialData?: Partial<TypeFormValues> & { id?: number }
  onSuccess?: () => void
  showToast: ShowToastFn
}

// ── Shared field styling (matches CreateWorkPermitForm) ───────────────────────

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

// ── Section header (matches CreateWorkPermitForm) ─────────────────────────────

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

// ── Component ─────────────────────────────────────────────────────────────────

const WorkPermitsTypesForm = ({ open, setOpen, mode = 'add', initialData, onSuccess, showToast }: Props) => {
  const isEdit = mode === 'edit'
  const { lang } = useParams()
  const langValue = (Array.isArray(lang) ? lang[0] : lang) || 'en'
  const isAr = langValue === 'ar'
  const t = useWorkPermitTranslations()
  const ts = t?.settings?.types
  const tc = t?.settings?.common

  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting }
  } = useForm<TypeFormValues>({
    resolver: valibotResolver(TypeSchema),
    defaultValues: {
      id: undefined,
      name: '',
      nameAr: '',
      description: '',
      descriptionAr: '',
      displayOrder: 1,
      isActive: true
    }
  })

  useEffect(() => {
    if (open) {
      if (isEdit && initialData) {
        reset({
          id: initialData.id,
          name: initialData.name ?? '',
          nameAr: initialData.nameAr ?? '',
          description: initialData.description ?? '',
          descriptionAr: initialData.descriptionAr ?? '',
          displayOrder: initialData.displayOrder ?? 1,
          isActive: initialData.isActive ?? true
        })
      } else {
        reset({
          id: undefined,
          name: '',
          nameAr: '',
          description: '',
          descriptionAr: '',
          displayOrder: 1,
          isActive: true
        })
      }
    }
  }, [open, isEdit, initialData, reset])

  const handleClose = () => {
    if (!isSubmitting) setOpen(false)
  }

  const onSubmit = async (data: TypeFormValues) => {
    try {
      if (isEdit) {
        const id = initialData?.id
        if (!id) return
        await updateWorkPermitsType(id, {
          id,
          name: data.name,
          nameAr: data.nameAr,
          description: data.description ?? null,
          descriptionAr: data.descriptionAr ?? null,
          displayOrder: data.displayOrder,
          isActive: data.isActive
        })
        showToast(ts?.editSuccess ?? 'Type updated successfully', 'success')
      } else {
        await addWorkPermitsType({
          name: data.name,
          nameAr: data.nameAr,
          description: data.description ?? null,
          descriptionAr: data.descriptionAr ?? null,
          displayOrder: data.displayOrder
        })
        showToast(ts?.addSuccess ?? 'Type added successfully', 'success')
      }
      onSuccess?.()
      handleClose()
    } catch {
      setError('root', { message: tc?.operationFailed ?? 'The operation failed, please try again' })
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
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2,
          p: 4,
          pb: 2,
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
          <Tags size={24} color='white' />
        </Box>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant='h5' fontWeight={700} sx={{ lineHeight: 1.2 }}>
            {isEdit ? (ts?.editTitle ?? 'Edit Work Permit Type') : (ts?.addTitle ?? 'Add Work Permit Type')}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }}>
            {isEdit
              ? (ts?.listSubtitle ?? 'Update the type details below')
              : (ts?.listSubtitle ?? 'Fill in the details for the new type')}
          </Typography>
        </Box>
      </Box>

      <DialogContent sx={{ p: 0 }}>
        <Box sx={{ p: 4 }}>
          {errors.root && (
            <Alert severity='error' sx={{ mb: 3, borderRadius: '10px' }} onClose={() => setError('root', {})}>
              {errors.root.message}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Section 1: Basic Info */}
            <Box sx={{ mb: 4 }}>
              <SectionHeader
                icon='ri-text'
                title={ts?.sections?.basicInfoTitle ?? 'Basic Information'}
                subtitle={ts?.sections?.basicInfoSubtitle ?? 'Enter type name in both languages'}
              />
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='nameAr'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        dir='rtl'
                        label={ts?.fields?.nameAr ?? 'Name (Arabic)'}
                        error={!!errors.nameAr}
                        helperText={errors.nameAr?.message}
                        sx={fieldSx}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='name'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        dir='ltr'
                        label={ts?.fields?.nameEn ?? 'Name (English)'}
                        error={!!errors.name}
                        helperText={errors.name?.message}
                        sx={fieldSx}
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </Box>

            <Divider sx={{ mb: 4 }} />

            {/* Section 2: Details & Settings */}
            <Box sx={{ mb: 4 }}>
              <SectionHeader
                icon='ri-settings-3-line'
                title={ts?.sections?.detailsTitle ?? 'Details & Settings'}
                subtitle={ts?.sections?.detailsSubtitle ?? 'Description and display configuration'}
              />
              <Grid container spacing={3}>
                <Grid size={{ xs: 12 }}>
                  <Controller
                    name='descriptionAr'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        value={field.value ?? ''}
                        fullWidth
                        multiline
                        rows={2}
                        dir='rtl'
                        label={ts?.fields?.descriptionAr ?? 'Description (Arabic)'}
                        error={!!errors.descriptionAr}
                        helperText={errors.descriptionAr?.message}
                        sx={fieldSx}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Controller
                    name='description'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        value={field.value ?? ''}
                        fullWidth
                        multiline
                        rows={2}
                        dir='ltr'
                        label={ts?.fields?.descriptionEn ?? 'Description (English)'}
                        error={!!errors.description}
                        helperText={errors.description?.message}
                        sx={fieldSx}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='displayOrder'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        type='number'
                        label={ts?.fields?.displayOrder ?? 'Display Order'}
                        slotProps={{ htmlInput: { min: 1 } }}
                        error={!!errors.displayOrder}
                        helperText={errors.displayOrder?.message}
                        onChange={e => field.onChange(e.target.value === '' ? 1 : Math.max(1, Number(e.target.value)))}
                        sx={fieldSx}
                      />
                    )}
                  />
                </Grid>
                {isEdit && (
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Controller
                      name='isActive'
                      control={control}
                      render={({ field }) => (
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            height: '100%',
                            pt: { xs: 0, md: 1 }
                          }}
                        >
                          <FormControlLabel
                            labelPlacement='start'
                            label={
                              <Typography variant='body2' fontWeight={600} color='text.secondary'>
                                {ts?.fields?.isActive ?? 'Active Status'}
                              </Typography>
                            }
                            control={
                              <Switch
                                {...field}
                                checked={field.value}
                                onChange={e => field.onChange(e.target.checked)}
                                color='warning'
                                sx={{ transform: 'scale(1.1)', ml: 1 }}
                              />
                            }
                            sx={{ ml: 0, gap: 1 }}
                          />
                        </Box>
                      )}
                    />
                  </Grid>
                )}
              </Grid>
            </Box>

            <Divider sx={{ mb: 3 }} />

            {/* Actions */}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
              <Button
                type='button'
                variant='outlined'
                color='secondary'
                onClick={handleClose}
                disabled={isSubmitting}
                sx={{ borderRadius: '10px', px: 3, py: 1.5, fontWeight: 600 }}
              >
                {tc?.cancel ?? 'Cancel'}
              </Button>
              <Button
                type='submit'
                variant='contained'
                color='warning'
                disabled={isSubmitting}
                startIcon={
                  isSubmitting ? <CircularProgress size={16} color='inherit' /> : <i className='ri-save-line' />
                }
                sx={{ borderRadius: '10px', px: 4, py: 1.5, fontWeight: 600 }}
              >
                {isSubmitting ? (tc?.saving ?? 'Saving...') : (tc?.save ?? 'Save')}
              </Button>
            </Box>
          </form>
        </Box>
      </DialogContent>
    </Dialog>
  )
}

export default WorkPermitsTypesForm
