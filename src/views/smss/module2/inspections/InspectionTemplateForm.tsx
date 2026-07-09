/* eslint-disable */
'use client'

import { forwardRef, useEffect, useState } from 'react'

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
  Autocomplete,
  Typography
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'
import { Form, Settings } from 'lucide-react'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useInspectionTranslations } from '@/hooks/useInspectionTranslations'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import {
  addInspectionTemplate,
  updateInspectionTemplate,
  getInspectionChecklists,
  getInspectionTypes,
  InspectionChecklistsDataType,
  InspectionTypesDataType,
  InspectionTemplateType
} from '@/services/operations-safety-services/inspections'
import { useParams } from 'next/navigation'

export const InspectionTemplateSchema = v.object({
  name: v.pipe(v.string(), v.minLength(1, 'English name is required')),
  nameAr: v.pipe(v.string(), v.minLength(1, 'الاسم بالعربي مطلوب')),
  description: v.string(),
  descriptionAr: v.string(),
  inspectionTypeId: v.number(),
  checklistId: v.string()
})

export type InspectionTemplateSchemaType = v.InferOutput<typeof InspectionTemplateSchema>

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
  icon: React.ReactNode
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
      <Typography variant='h6' fontWeight={600}>
        {title}
      </Typography>
      <Typography variant='body2' color='text.secondary' sx={{ mt: 0.25 }}>
        {subtitle}
      </Typography>
    </Box>
  </Box>
)

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  mode?: 'add' | 'edit'
  initialData?: InspectionTemplateType | null
  onSuccess?: () => void
}

const InspectionTemplateForm = ({ open, setOpen, mode = 'add', initialData = null, onSuccess }: Props) => {
  const dictionary = useDictionary()
  const t = useInspectionTranslations()
  const isEdit = mode === 'edit'

  const [inspectionTypes, setInspectionTypes] = useState<InspectionTypesDataType[]>([])
  useEffect(() => {
    const fetchInspectionTypes = async () => {
      try {
        const result = await getInspectionTypes({ PageSize: 9999 })
        setInspectionTypes(result.items)
      } catch (error) {
        console.error('Error fetching inspection types:', error)
      }
    }

    if (open) {
      fetchInspectionTypes()
    }
  }, [open])

  const [inspectionChecklists, setInspectionChecklists] = useState<InspectionChecklistsDataType[]>([])
  useEffect(() => {
    const fetchInspectionChecklists = async () => {
      try {
        const result = await getInspectionChecklists({ PageSize: 9999 })
        setInspectionChecklists(result.items)
      } catch (error) {
        console.error('Error fetching inspection checklists:', error)
      }
    }

    if (open) {
      fetchInspectionChecklists()
    }
  }, [open])

  const { lang } = useParams() as { lang: 'ar' | 'en' }

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<InspectionTemplateSchemaType>({
    resolver: valibotResolver(InspectionTemplateSchema),
    defaultValues: {
      name: '',
      nameAr: '',
      description: '',
      descriptionAr: '',
      inspectionTypeId: 1,
      checklistId: ''
    }
  })

  useEffect(() => {
    if (open && isEdit && initialData) {
      reset({
        name: initialData.name || '',
        nameAr: initialData.nameAr || '',
        description: initialData.description || '',
        descriptionAr: initialData.descriptionAr || '',
        inspectionTypeId: initialData.inspectionTypeId,
        checklistId: initialData.checklistId
      })
    } else if (open && !isEdit) {
      reset({
        name: '',
        nameAr: '',
        description: '',
        descriptionAr: '',
        inspectionTypeId: 1,
        checklistId: ''
      })
    }
  }, [open, isEdit, initialData, reset])

  const handleClose = () => {
    setOpen(false)
  }

  const onSubmit = async (data: InspectionTemplateSchemaType) => {
    try {
      if (isEdit && initialData?.id) {
        const result = await updateInspectionTemplate(initialData.id, data)
        console.log('Successfully updated:', result)
      } else {
        const result = await addInspectionTemplate(data)
        console.log('Successfully added:', result)
      }
      onSuccess && onSuccess()
      handleClose()
    } catch (error) {
      console.error('Submission error:', error)
    }
  }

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
          boxShadow: theme =>
            theme.palette.mode === 'dark'
              ? '0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.06)'
              : '0 24px 64px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.04)',
          overflow: 'hidden',
          bgcolor: 'background.paper'
        }
      }}
    >
      <Box>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 2,
            p: 4,
            borderBottom: '1px solid',
            borderColor: 'divider',
            bgcolor: theme =>
              theme.palette.mode === 'dark'
                ? 'rgba(var(--mui-palette-background-defaultChannel) / 0.4)'
                : 'rgba(var(--mui-palette-background-defaultChannel) / 0.6)'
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
            <Settings className='w-7 h-7 text-white' />
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant='h4' fontWeight={700} sx={{ lineHeight: 1.2 }}>
              {isEdit ? (t?.form?.editTemplateTitle || 'Edit Inspection Template') : (t?.form?.addTemplateTitle || 'Add New Inspection Template')}
            </Typography>
            <Typography variant='body1' color='text.secondary' sx={{ mt: 0.5 }}>
              {isEdit
                ? (t?.form?.editTemplateDescription || 'Update inspection template details')
                : (t?.form?.addTemplateDescription || 'Create a new inspection template for recurring inspections')}
            </Typography>
          </Box>
        </Box>

        <DialogContent sx={{ p: 0 }}>
          <Box sx={{ p: 4 }}>
            <form onSubmit={handleSubmit(onSubmit)}>
              <Box sx={{ mb: 4 }}>
                <SectionHeader
                  icon={<Form className='w-5 h-5 text-white' />}
                  color='var(--mui-palette-info-main)'
                  title={t?.form?.sections?.basicInfo || 'Basic Information'}
                  subtitle={t?.form?.sections?.basicInfoDesc || 'Enter the template name and description'}
                />
                <Grid container spacing={3}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name='nameAr'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      sx={fieldSx}
                      dir={lang === 'ar' ? 'rtl' : 'ltr'}
                      label={t?.form?.fields?.nameAr || 'Name (Arabic)'}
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
                      dir={lang === 'ar' ? 'rtl' : 'ltr'}
                      label={t?.form?.fields?.name || 'Name (English)'}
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
                      rows={3}
                      sx={fieldSx}
                      dir={lang === 'ar' ? 'rtl' : 'ltr'}
                      label={t?.form?.fields?.descriptionAr || 'Description (Arabic)'}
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
                      rows={3}
                      sx={fieldSx}
                      dir={lang === 'ar' ? 'rtl' : 'ltr'}
                      label={t?.form?.fields?.description || 'Description (English)'}
                      error={!!errors.description}
                      helperText={errors.description?.message}
                    />
                  )}
                />
              </Grid>
                </Grid>
              </Box>

              <Box sx={{ mb: 4 }}>
                <SectionHeader
                  icon={<Settings className='w-5 h-5 text-white' />}
                  color='var(--mui-palette-warning-main)'
                  title={t?.form?.sections?.configuration || 'Configuration'}
                  subtitle={isEdit
                    ? (t?.form?.sections?.configurationLockedDesc || 'Template type and checklist cannot be changed after creation')
                    : (t?.form?.sections?.configurationDesc || 'Select inspection type and checklist')}
                />
                <Grid container spacing={3}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name='inspectionTypeId'
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <Autocomplete
                      options={inspectionTypes}
                      getOptionLabel={option => (lang === 'ar' ? option.nameAr : option.name)}
                      value={inspectionTypes.find(inspectionType => inspectionType.id === value) || null}
                      onChange={(_, newValue) => {
                        onChange(newValue ? newValue.id : '')
                      }}
                      disabled={isEdit}
                      renderOption={(props, option) => (
                        <li {...props} key={option.id}>
                          {lang === 'ar' ? option.nameAr : option.name}
                        </li>
                      )}
                      renderInput={params => (
                        <TextField
                          {...params}
                          fullWidth
                          sx={fieldSx}
                          label={t?.form?.fields?.type || 'Inspection Type'}
                          error={!!errors.inspectionTypeId}
                          helperText={errors.inspectionTypeId?.message}
                        />
                      )}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name='checklistId'
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <Autocomplete
                      options={inspectionChecklists}
                      getOptionLabel={option => (lang === 'ar' ? option.nameAr : option.name)}
                      value={inspectionChecklists.find(inspectionChecklist => inspectionChecklist.id === value) || null}
                      onChange={(_, newValue) => {
                        onChange(newValue ? newValue.id : '')
                      }}
                      disabled={isEdit}
                      renderOption={(props, option) => (
                        <li {...props} key={option.id}>
                          {lang === 'ar' ? option.nameAr : option.name}
                        </li>
                      )}
                      renderInput={params => (
                        <TextField
                          {...params}
                          fullWidth
                          sx={fieldSx}
                          label={t?.form?.fields?.checklist || 'Inspection Checklist'}
                          error={!!errors.checklistId}
                          helperText={errors.checklistId?.message}
                        />
                      )}
                    />
                  )}
                />
              </Grid>
                </Grid>
              </Box>

            <Box sx={{ mt: 6 }}>
              <Divider />
              <CardActions sx={{ justifyContent: 'end', pt: 4, px: 0, gap: 2 }}>
                <PermissionGate permission={PERMISSIONS.INSPECTIONS.CHECKLISTS_MANAGE}>
                  <Button
                    type='submit'
                    variant='contained'
                    disabled={isSubmitting}
                    sx={{
                      borderRadius: '10px',
                      textTransform: 'none',
                      fontWeight: 600,
                      px: 4
                    }}
                  >
                    {isSubmitting
                      ? t?.common?.saving || 'Saving...'
                      : t?.common?.save || 'Save'}
                  </Button>
                </PermissionGate>
                <Button
                  type='button'
                  variant='outlined'
                  color='secondary'
                  onClick={handleClose}
                  sx={{
                    borderRadius: '10px',
                    textTransform: 'none',
                    fontWeight: 600,
                    px: 4
                  }}
                >
                  {t?.common?.cancel || 'Cancel'}
                </Button>
              </CardActions>
            </Box>
          </form>
          </Box>
        </DialogContent>
      </Box>
    </Dialog>
  )
}

export default InspectionTemplateForm
