/* eslint-disable */
'use client'

import { useEffect, type ReactNode } from 'react'

import {
  Dialog,
  DialogContent,
  Grid,
  TextField,
  Button,
  Box,
  Divider,
  CardActions,
  Switch,
  FormControlLabel,
  Typography
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'
import { CalendarRange, Info } from 'lucide-react'

import { useDictionary } from '@/contexts/DictionaryContext'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { addInspectionType, updateInspectionType } from '@/services/operations-safety-services/inspections'
import { useParams } from 'next/navigation'

export const InspectionTypeSchema = v.object({
  id: v.optional(v.number()),
  name: v.pipe(v.string(), v.minLength(1, 'English name is required')),
  nameAr: v.pipe(v.string(), v.minLength(1, 'الاسم بالعربي مطلوب')),
  description: v.string(),
  descriptionAr: v.string(),
  frequencyDays: v.pipe(v.number(), v.minValue(0, 'Must be 0 or more')),
  displayOrder: v.pipe(v.number(), v.minValue(1, 'Must be 1 or more')),
  isActive: v.boolean()
})

export type InspectionTypeSchemaType = v.InferOutput<typeof InspectionTypeSchema>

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
  icon: ReactNode
  color: string
  title: string
  subtitle: string
}) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
    <Box
      sx={{
        width: 40,
        height: 40,
        borderRadius: '10px',
        background: `linear-gradient(135deg, ${color}, ${color}dd)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0
      }}
    >
      {icon}
    </Box>
    <Box>
      <Typography variant='subtitle1' fontWeight={700}>
        {title}
      </Typography>
      <Typography variant='body2' color='text.secondary'>
        {subtitle}
      </Typography>
    </Box>
  </Box>
)

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  mode?: 'add' | 'edit'
  initialData?: InspectionTypeSchemaType & { id?: string | number }
  onSuccess?: () => void
}

const InspectionTypeForm = ({ open, setOpen, mode = 'add', initialData, onSuccess }: Props) => {
  const isEdit = mode === 'edit'
  const isAdd = mode === 'add'

  const dictionary = useDictionary()

  const params = useParams()
  const { lang } = params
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
      frequencyDays: 0,
      displayOrder: 1,
      isActive: true
    }
  })

  useEffect(() => {
    if (open) {
      if (isEdit && initialData) {
        reset(initialData)
      } else if (isAdd) {
        reset({
          name: '',
          nameAr: '',
          description: '',
          descriptionAr: '',
          frequencyDays: 0,
          displayOrder: 1,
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
        const result = await addInspectionType(addData)
        onSuccess && onSuccess()

        console.log('Successfully added:', result)
      } else {
        const id = initialData?.id

        if (!id) {
          console.error('No ID found for update')
          return
        }
        const result = await updateInspectionType(id, { ...data, id })
        onSuccess && onSuccess()

        console.log('Successfully updated:', result)
      }
      handleClose()
    } catch (error) {
      console.error('Submission error:', error)
    }
  }

  const t = dictionary['module_2'].settings['inspection-types']

  return (
    <Dialog
      fullWidth
      open={open}
      onClose={handleClose}
      maxWidth='md'
      scroll='body'
      PaperProps={{
        sx: {
          borderRadius: '14px',
          boxShadow: '0 24px 64px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.04)',
          overflow: 'hidden',
          bgcolor: 'background.paper'
        }
      }}
    >
      {/* Header with gradient icon */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2,
          p: 4,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: 'rgba(var(--mui-palette-background-defaultChannel) / 0.6)'
        }}
      >
        <Box
          sx={{
            width: 52,
            height: 52,
            borderRadius: '14px',
            background: 'linear-gradient(135deg, var(--mui-palette-primary-light), var(--mui-palette-primary-dark))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel) / 0.35)'
          }}
        >
          <CalendarRange className='w-7 h-7 text-white' style={{ width: 28, height: 28, color: 'white' }} />
        </Box>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant='h4' fontWeight={700} sx={{ lineHeight: 1.2 }}>
            {isAdd ? t['add-new-inspection-type'] : t['edit-inspection-type']}
          </Typography>
          <Typography variant='body1' color='text.secondary' sx={{ mt: 0.5 }}>
            {isAdd ? t['form-add-subtitle'] || 'Add a new inspection type' : t['form-edit-subtitle'] || 'Edit the inspection type'}
          </Typography>
        </Box>
      </Box>

      <DialogContent sx={{ p: 0 }}>
        <Box sx={{ p: 4 }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Identity section */}
            <Box sx={{ mb: 4 }}>
              <SectionHeader
                icon={<Info className='w-5 h-5 text-white' style={{ width: 20, height: 20, color: 'white' }} />}
                color='var(--mui-palette-info-main)'
                title={t['form-identity-section'] || 'Basic Information'}
                subtitle={t['form-identity-section-subtitle'] || 'Enter the inspection type name and description'}
              />
              <Grid container spacing={3}>
                {isEdit && (
                  <Grid size={{ xs: 12 }}>
                    <Controller
                      name='isActive'
                      control={control}
                      render={({ field }) => (
                        <FormControlLabel
                          labelPlacement='start'
                          label={t['active-status'] || 'Status'}
                          control={
                            <Switch
                              {...field}
                              checked={field.value}
                              onChange={e => field.onChange(e.target.checked)}
                              color='primary'
                              sx={{ transform: 'scale(1.2)', ml: 1 }}
                            />
                          }
                          sx={{
                            ml: 0,
                            '& .MuiFormControlLabel-label': {
                              fontSize: '1.1rem',
                              color: 'text.secondary',
                              fontWeight: 500
                            }
                          }}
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
                        sx={fieldSx}
                        dir={langValue === 'ar' ? 'rtl' : 'ltr'}
                        label={t['inspection-type-name-ar'] || 'Name (Arabic)'}
                        error={!!errors.nameAr}
                        helperText={errors.nameAr?.message}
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
                        sx={fieldSx}
                        dir={langValue === 'ar' ? 'rtl' : 'ltr'}
                        label={t['inspection-type-name'] || 'Name (English)'}
                        error={!!errors.name}
                        helperText={errors.name?.message}
                      />
                    )}
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <Controller
                    name='descriptionAr'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        multiline
                        rows={2}
                        sx={fieldSx}
                        dir={langValue === 'ar' ? 'rtl' : 'ltr'}
                        label={t['inspection-type-description-ar'] || 'Description (Arabic)'}
                        error={!!errors.descriptionAr}
                        helperText={errors.descriptionAr?.message}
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
                        fullWidth
                        multiline
                        rows={2}
                        sx={fieldSx}
                        dir={langValue === 'ar' ? 'rtl' : 'ltr'}
                        label={t['inspection-type-description'] || 'Description (English)'}
                        error={!!errors.description}
                        helperText={errors.description?.message}
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </Box>

            {/* Settings section */}
            <Box sx={{ mb: 4 }}>
              <SectionHeader
                icon={<CalendarRange className='w-5 h-5 text-white' style={{ width: 20, height: 20, color: 'white' }} />}
                color='var(--mui-palette-primary-main)'
                title={t['form-settings-section'] || 'Settings'}
                subtitle={t['form-settings-section-subtitle'] || 'Configure frequency and display order'}
              />
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='frequencyDays'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        type='number'
                        sx={fieldSx}
                        label={t['inspection-type-frequency-days'] || 'Frequency (Days)'}
                        slotProps={{ htmlInput: { min: 0 } }}
                        error={!!errors.frequencyDays}
                        helperText={errors.frequencyDays?.message}
                        onChange={e => {
                          const val = Number(e.target.value)
                          field.onChange(Math.max(0, val))
                        }}
                      />
                    )}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='displayOrder'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        type='number'
                        sx={fieldSx}
                        label={t['inspection-type-display-order'] || 'Display Order'}
                        slotProps={{ htmlInput: { min: 1 } }}
                        error={!!errors.displayOrder}
                        helperText={errors.displayOrder?.message}
                        onChange={e => {
                          const val = Number(e.target.value)
                          field.onChange(e.target.value === '' ? '' : Math.max(1, val))
                        }}
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </Box>
          </form>
        </Box>
      </DialogContent>

      <Divider />
      <CardActions sx={{ justifyContent: 'end', px: 4, py: 2.5, gap: 1 }}>
        <Button variant='outlined' color='secondary' onClick={handleClose}>
          {t.cancel || 'Cancel'}
        </Button>
        <PermissionGate permission={PERMISSIONS.INSPECTIONS.CHECKLISTS_MANAGE}>
          <Button type='submit' variant='contained' disabled={isSubmitting} onClick={handleSubmit(onSubmit)}>
            {isSubmitting ? (t.saving || 'Saving...') : (t.save || 'Save')}
          </Button>
        </PermissionGate>
      </CardActions>
    </Dialog>
  )
}

export default InspectionTypeForm
