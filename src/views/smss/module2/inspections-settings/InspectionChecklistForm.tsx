/* eslint-disable */
'use client'

import { useEffect } from 'react'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  TextField,
  Button,
  Box,
  Typography,
  Divider,
  Switch,
  FormControlLabel,
  CircularProgress
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'

import { useDictionary } from '@/contexts/DictionaryContext'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import {
  addInspectionChecklist,
  updateInspectionChecklist
} from '@/services/operations-safety-services/inspections'
import { useParams } from 'next/navigation'

export const InspectionTypeSchema = v.object({
  id: v.optional(v.string()),
  name: v.pipe(v.string(), v.minLength(1, 'English name is required')),
  nameAr: v.pipe(v.string(), v.minLength(1, 'الاسم بالعربي مطلوب')),
  description: v.string(),
  descriptionAr: v.string(),
  source: v.string(),
  isActive: v.boolean()
})

export type InspectionTypeSchemaType = v.InferOutput<typeof InspectionTypeSchema>

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  mode?: 'add' | 'edit'
  initialData?: InspectionTypeSchemaType & { id?: string | number }
  onSuccess?: () => void
}

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '14px',
    transition: 'box-shadow 0.2s, border-color 0.2s',
    '& fieldset': { borderColor: 'divider', borderWidth: '1.5px' },
    '&:hover fieldset': { borderColor: 'primary.light' },
    '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' },
    '&.Mui-focused': { boxShadow: '0 0 0 3px rgba(var(--mui-palette-primary-mainChannel) / 0.12)' }
  },
  '& .MuiInputLabel-root.Mui-focused': { color: 'primary.main' },
  '& .MuiInputLabel-root': { fontSize: '0.875rem' },
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem' }
}

const SectionHeader = ({
  icon,
  color,
  title,
  subtitle
}: {
  icon: string
  color: string
  title: string
  subtitle: string
}) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 2,
      mb: 2,
      pb: 2,
      borderBottom: '1.5px solid',
      borderColor: 'divider'
    }}
  >
    <Box
      sx={{
        width: 40,
        height: 40,
        borderRadius: '14px',
        background: `linear-gradient(135deg, var(--mui-palette-${color}-light), var(--mui-palette-${color}-dark))`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: `0 4px 12px rgba(var(--mui-palette-${color}-mainChannel) / 0.35)`
      }}
    >
      <i className={icon} style={{ fontSize: 18, color: 'white' }} />
    </Box>
    <Box>
      <Typography variant='h6' fontWeight={700} color='text.primary' sx={{ lineHeight: 1.2 }}>
        {title}
      </Typography>
      <Typography variant='body2' color='text.secondary' sx={{ mt: 0.25 }}>
        {subtitle}
      </Typography>
    </Box>
  </Box>
)

const InspectionChecklistForm = ({ open, setOpen, mode = 'add', initialData, onSuccess }: Props) => {
  const isEdit = mode === 'edit'
  const isAdd = mode === 'add'
  const dictionary = useDictionary()
  const { lang } = useParams()
  const langValue = Array.isArray(lang) ? lang[0] : lang

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<InspectionTypeSchemaType>({
    resolver: valibotResolver(InspectionTypeSchema),
    defaultValues: {
      id: undefined,
      name: '',
      nameAr: '',
      description: '',
      descriptionAr: '',
      source: '',
      isActive: true
    }
  })

  useEffect(() => {
    if (open) {
      if (isEdit && initialData) {
        reset({
          ...initialData,
          description: initialData.description ?? '',
          descriptionAr: initialData.descriptionAr ?? ''
        })
      } else if (isAdd) {
        reset({
          name: '',
          nameAr: '',
          description: '',
          descriptionAr: '',
          source: '',
          isActive: true
        })
      }
    }
  }, [open, isEdit, initialData, reset, mode])

  const handleClose = () => {
    setOpen(false)
  }

  const onSubmit = async (data: InspectionTypeSchemaType) => {
    try {
      if (isAdd) {
        const { isActive, ...addData } = data
        const result = await addInspectionChecklist(addData)
        onSuccess && onSuccess()
        console.log('Successfully added:', result)
      } else {
        const id = initialData?.id
        if (!id) {
          console.error('No ID found for update')
          return
        }
        const result = await updateInspectionChecklist(id, { ...data, id })
        onSuccess && onSuccess()
        console.log('Successfully updated:', result)
      }
      handleClose()
    } catch (error) {
      console.error('Submission error:', error)
    }
  }

  const t = dictionary['module_2'].settings['inspection-checklists']

  return (
    <Dialog
      open={open}
      onClose={isSubmitting ? undefined : handleClose}
      maxWidth='md'
      fullWidth
      slotProps={{ paper: { sx: { borderRadius: '20px', boxShadow: '0 24px 64px rgba(0,0,0,0.12)' } } }}
    >
      {/* Title */}
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          py: 2,
          px: 3,
          borderBottom: '1px solid',
          borderColor: 'divider',
          borderLeft: '4px solid',
          borderLeftColor: 'primary.main'
        }}
      >
        <i className='ri-list-check-3' style={{ fontSize: 20, color: 'var(--mui-palette-primary-main)' }} />
        <Typography variant='h6' fontWeight={700} component='span'>
          {isAdd ? t['add-new-inspection-checklist'] : t['edit-inspection-checklist']}
        </Typography>
      </DialogTitle>

      {/* Content */}
      <DialogContent sx={{ px: 3, py: 3 }}>
        {/* Step heading */}
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Box
            sx={{
              width: 52,
              height: 52,
              borderRadius: '16px',
              background: 'linear-gradient(135deg, var(--mui-palette-primary-light), var(--mui-palette-primary-dark))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 1.5,
              boxShadow: '0 8px 24px rgba(var(--mui-palette-primary-mainChannel) / 0.35)'
            }}
          >
            <i className='ri-list-check-3' style={{ fontSize: 24, color: 'white' }} />
          </Box>
          <Typography variant='h5' fontWeight={700} color='text.primary'>
            {isAdd ? t['add-new-inspection-checklist'] : t['edit-inspection-checklist']}
          </Typography>
          <Typography variant='body1' color='text.secondary' sx={{ mt: 0.5 }}>
            {isAdd ? t['form-add-subtitle'] : t['form-edit-subtitle']}
          </Typography>
        </Box>

        {/* Identity section */}
        <Box sx={{ mb: 3 }}>
          <SectionHeader
            icon='ri-information-line'
            color='primary'
            title={t['form-identity-section']}
            subtitle={t['form-identity-section-subtitle']}
          />
          <Grid container spacing={2}>
            {isEdit && (
              <Grid size={{ xs: 12 }}>
                <Controller
                  name='isActive'
                  control={control}
                  render={({ field }) => (
                    <FormControlLabel
                      labelPlacement='start'
                      label={
                        <Typography variant='body2' fontWeight={600}>
                          {field.value ? t.active : t['not-active']}
                        </Typography>
                      }
                      control={
                        <Switch
                          {...field}
                          checked={field.value}
                          onChange={e => field.onChange(e.target.checked)}
                          color='success'
                        />
                      }
                      sx={{ ml: 0 }}
                    />
                  )}
                />
              </Grid>
            )}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='nameAr'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    size='small'
                    dir={langValue === 'ar' ? 'rtl' : 'ltr'}
                    label={dictionary['module_2'].critical[66]}
                    error={!!errors.nameAr}
                    helperText={errors.nameAr?.message}
                    sx={fieldSx}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='name'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    size='small'
                    dir={langValue === 'ar' ? 'rtl' : 'ltr'}
                    label={dictionary['module_2'].critical[67]}
                    error={!!errors.name}
                    helperText={errors.name?.message}
                    sx={fieldSx}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='source'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    size='small'
                    dir={langValue === 'ar' ? 'rtl' : 'ltr'}
                    label={t['inspection-checklist-source']}
                    error={!!errors.nameAr}
                    helperText={errors.nameAr?.message}
                    sx={fieldSx}
                  />
                )}
              />
            </Grid>
          </Grid>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Description section */}
        <Box>
          <SectionHeader
            icon='ri-file-text-line'
            color='info'
            title={t['form-description-section']}
            subtitle={t['form-description-section-subtitle']}
          />
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='descriptionAr'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    size='small'
                    multiline
                    rows={3}
                    dir={langValue === 'ar' ? 'rtl' : 'ltr'}
                    label={dictionary['module_2'].critical[68]}
                    error={!!errors.descriptionAr}
                    helperText={errors.descriptionAr?.message}
                    sx={fieldSx}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='description'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    size='small'
                    multiline
                    rows={3}
                    dir={langValue === 'ar' ? 'rtl' : 'ltr'}
                    label={dictionary['module_2'].critical[69]}
                    error={!!errors.description}
                    helperText={errors.description?.message}
                    sx={fieldSx}
                  />
                )}
              />
            </Grid>
          </Grid>
        </Box>
      </DialogContent>

      {/* Actions */}
      <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider', gap: 1 }}>
        <Button variant='outlined' onClick={handleClose} disabled={isSubmitting} sx={{ borderRadius: '10px' }}>
          {t.cancel}
        </Button>
        <PermissionGate permission={PERMISSIONS.INSPECTIONS.CHECKLISTS_MANAGE}>
          <Button
            variant='contained'
            onClick={handleSubmit(onSubmit)}
            disabled={isSubmitting}
            startIcon={isSubmitting ? <CircularProgress size={14} color='inherit' /> : undefined}
            sx={{
              borderRadius: '10px',
              background: 'linear-gradient(135deg, var(--mui-palette-primary-light), var(--mui-palette-primary-dark))',
              boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel) / 0.35)',
              '&:hover': { boxShadow: '0 6px 16px rgba(var(--mui-palette-primary-mainChannel) / 0.45)' }
            }}
          >
            {isSubmitting ? t.saving : t.save}
          </Button>
        </PermissionGate>
      </DialogActions>
    </Dialog>
  )
}

export default InspectionChecklistForm
