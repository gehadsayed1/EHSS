/* eslint-disable */
'use client'

import { forwardRef, useEffect, useState } from 'react'

import {
  Dialog,
  DialogTitle,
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
import { CalendarRange, InspectionPanel, ListCheck } from 'lucide-react'

import { useInspectionTranslations } from '@/hooks/useInspectionTranslations'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import type { 
  InspectionDataType, 
  InspectionTemplateType
} from '@/services/operations-safety-services/inspections'
import type { Department } from '@/server/queries/lookupQueries'
import type { User } from '@/services/usersService'
import type { Site } from '@/services/sitesService'
import {
  getInspectionTemplates
} from '@/services/operations-safety-services/inspections'
import {
  getUsersCached,
  getDepartmentsCached,
  getSitesCached
} from '@/services/sharedCacheUtils'
// Server Action Imports
import { createInspectionAction, updateInspectionAction } from '@/server/actions/inspectionActions'
import type { InspectionFormEvents } from './types/event-contracts'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { useParams } from 'next/navigation'

const CustomInput = forwardRef((props: any, ref) => {
  return <TextField fullWidth inputRef={ref} {...props} label={props.label || ''} autoComplete='off' />
})

export const InspectionTypeSchema = v.object({
  id: v.optional(v.string()),
  templateId: v.string(),
  location: v.object({
    en: v.string(),
    ar: v.string()
  }),
  departmentId: v.string(),
  inspectorId: v.string(),
  scheduledDate: v.date(),
  status: v.optional(v.number())
})

export type InspectionTypeSchemaType = v.InferOutput<typeof InspectionTypeSchema>

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  mode?: 'add' | 'edit'
  initialData?: InspectionDataType
  onSuccess?: InspectionFormEvents['onSuccess'] // Strict event contract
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
      mb: 3,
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

const InspectionForm = ({ open, setOpen, mode = 'add', initialData, onSuccess }: Props) => {
  const isEdit = mode === 'edit'
  const isAdd = mode === 'add'
  const t = useInspectionTranslations()

  const [dateTime, setDateTime] = useState<Date | null | undefined>(new Date())

  const [templates, setTemplates] = useState<InspectionTemplateType[]>([])
  // Templates API
  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const result = await getInspectionTemplates()
        setTemplates(result)
      } catch (error) {
        console.error('Failed to fetch templates', error)
      }
    }

    if (open) {
      fetchTemplates()
    }
  }, [open])

  const [locations, setLocations] = useState<Site[]>([])
  // Site API
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const result = await getSitesCached()
        setLocations(result)
      } catch (error) {
        console.error('Failed to fetch locations', error)
      }
    }

    if (open) fetchLocations()
  }, [open])

  const [departments, setDepartments] = useState<Department[]>([])
  // Departments API
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const result = await getDepartmentsCached()
        setDepartments(result)
      } catch (error) {
        console.error('Failed to fetch departments', error)
      }
    }

    if (open) {
      fetchDepartments()
    }
  }, [open])

  const [inspectors, setInspectors] = useState<User[]>([])
  
  // Inspectors API
  const fetchInspectors = async () => {
    try {
      const result = await getUsersCached()
      setInspectors(result)
    } catch (error) {
      console.error('Failed to fetch inspectors', error)
    }
  }

  useEffect(() => {
    if (open) {
      fetchInspectors()
    }
  }, [open])

  const { lang } = useParams() as { lang: 'ar' | 'en' }

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<InspectionTypeSchemaType>({
    resolver: valibotResolver(InspectionTypeSchema),
    defaultValues: {
      id: undefined,
      templateId: '',
      location: { en: '', ar: '' },
      departmentId: '',
      inspectorId: '',
      status: 1,
      scheduledDate: new Date()
    }
  })

  useEffect(() => {
    if (open) {
      if (isEdit && initialData) {
        reset({
          id: initialData.id,
          templateId: initialData.templateId,
          location: {
            en: initialData.location,
            ar: initialData.locationAr
          },
          departmentId: initialData.departmentId,
          inspectorId: initialData.inspectorId,
          scheduledDate: initialData.scheduledDate ? new Date(initialData.scheduledDate) : new Date(),
          status: initialData.status
        })
      } else if (isAdd) {
        reset({
          id: undefined,
          templateId: '',
          location: { en: '', ar: '' },
          departmentId: '',
          inspectorId: '',
          status: 1,
          scheduledDate: new Date()
        })
      }
    }
  }, [open, isEdit, initialData, reset, mode])

  const handleClose = () => {
    setOpen(false)
  }

  const onSubmit = async (data: InspectionTypeSchemaType) => {
    // console.log(data)

    try {
      if (isAdd) {
        const payload = {
          templateId: data.templateId,
          location: data.location.en,
          locationAr: data.location.ar,
          departmentId: data.departmentId,
          inspectorId: data.inspectorId,
          scheduledDate: data.scheduledDate.toISOString()
        }
        
        const result = await createInspectionAction(payload)
        if (!result.success) {
          throw new Error(result.error || 'Failed to create inspection')
        }
        
        onSuccess && onSuccess()
        console.log('Successfully added:', result.data)
      } else {
        const payload = {
          id: data.id,
          location: data.location.en,
          locationAr: data.location.ar,
          departmentId: data.departmentId,
          inspectorId: data.inspectorId,
          scheduledDate: data.scheduledDate.toISOString(),
          status: typeof data.status === 'string' ? data.status : String(data.status || '')
        }
        
        try {
          if (!initialData) {
            throw new Error('Initial data is required for update operation')
          }
          const result = await updateInspectionAction(initialData.id, payload)
          if (!result.success) {
            throw new Error(result.error || 'Failed to update inspection')
          }
          
          onSuccess && onSuccess()
          console.log('Successfully updated:', result.data)
        } catch (error) {
          console.error('Failed to update inspection:', error)
          throw error
        }
      }

      handleClose()
    } catch (error) {
      console.error('Submission error:', error)
    }
  }

  const inspectionStatuses = [
    { id: 1, label: t?.status?.open || 'Open' },
    { id: 2, label: t?.status?.inProgress || 'In Progress' },
    { id: 3, label: t?.status?.pending || 'Pending' },
    { id: 4, label: t?.status?.closed || 'Closed' }
  ]

  // console.log('Form Errors:', errors)

  return (
    <Dialog
      fullWidth
      open={open}
      onClose={handleClose}
      maxWidth='lg'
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
            <InspectionPanel className='w-7 h-7 text-white' />
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant='h4' fontWeight={700} sx={{ lineHeight: 1.2 }}>
              {isAdd
                ? t?.form?.addTitle || 'Add New Inspection'
                : t?.form?.editTitle || 'Edit Inspection'}
            </Typography>
            <Typography variant='body1' color='text.secondary' sx={{ mt: 0.5 }}>
              {isAdd
                ? t?.form?.addDescription || 'Create a new inspection record'
                : t?.form?.editDescription || 'Update inspection details'}
            </Typography>
          </Box>
        </Box>

        <DialogContent sx={{ p: 0 }}>
          <Box sx={{ p: 4 }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Box sx={{ mb: 4 }}>
              <SectionHeader
                icon='ri-file-list-3-line'
                color='primary'
                title={t?.form?.sections?.template || 'Template Selection'}
                subtitle={
                  isAdd
                    ? (t?.form?.sections?.templateSubtitle || 'Choose an inspection template')
                    : (t?.form?.sections?.templateLocked || 'Template cannot be changed after creation')
                }
              />
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='templateId'
                    control={control}
                    render={({ field: { value, onChange } }) => (
                      <Autocomplete
                        options={templates}
                        getOptionLabel={option => (lang === 'ar' ? option.nameAr : option.name)}
                        value={templates.find(template => template.id === value) || null}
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
                            label={t?.form?.fields?.template || 'Template'}
                            error={!!errors.templateId}
                            helperText={errors.templateId?.message}
                            sx={fieldSx}
                          />
                        )}
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </Box>

            <Box sx={{ mb: 4 }}>
              <SectionHeader
                icon='ri-map-pin-line'
                color='info'
                title={t?.form?.sections?.location || 'Location & Assignment'}
                subtitle={t?.form?.sections?.locationSubtitle || 'Specify where and when the inspection will take place'}
              />
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='location'
                    control={control}
                    render={({ field: { value, onChange } }) => (
                      <Autocomplete
                        options={locations}
                        getOptionLabel={option => (lang === 'ar' ? option.nameAr : option.name)}
                        value={locations.find(loc => loc.name === value?.en) || null}
                        onChange={(_, newValue) => {
                          if (newValue) {
                            onChange({
                              en: newValue.name,
                              ar: newValue.nameAr
                            })
                          } else {
                            onChange({ en: '', ar: '' })
                          }
                        }}
                        renderOption={(props, option) => (
                          <li {...props} key={option.id}>
                            {lang === 'ar' ? option.nameAr : option.name}
                          </li>
                        )}
                        renderInput={params => (
                          <TextField
                            {...params}
                            fullWidth
                            label={t?.form?.fields?.location || 'Location'}
                            error={!!errors.location?.en}
                            helperText={errors.location?.en?.message}
                            sx={fieldSx}
                          />
                        )}
                      />
                    )}
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='departmentId'
                    control={control}
                    render={({ field: { value, onChange } }) => (
                      <Autocomplete
                        options={departments}
                        getOptionLabel={option => (lang === 'ar' ? option.nameAr || option.name : option.name || '')}
                        value={departments.find(department => department.id === value) || null}
                        onChange={(_, newValue) => {
                          onChange(newValue ? newValue.id : '')
                        }}
                        renderOption={(props, option) => (
                          <li {...props} key={option.id}>
                            {lang === 'ar' ? option.nameAr || option.name : option.name || ''}
                          </li>
                        )}
                        renderInput={params => (
                          <TextField
                            {...params}
                            fullWidth
                            label={t?.form?.fields?.department || 'Department'}
                            error={!!errors.departmentId}
                            helperText={errors.departmentId?.message}
                            sx={fieldSx}
                          />
                        )}
                      />
                    )}
                  />
                </Grid>

                {isEdit && (
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Controller
                      name='status'
                      control={control}
                      render={({ field }) => (
                        <Autocomplete
                          options={inspectionStatuses}
                          getOptionLabel={option => option.label}
                          value={inspectionStatuses.find(s => s.id === field.value) || null}
                          onChange={(_, newValue) => {
                            field.onChange(newValue ? newValue.id : undefined)
                          }}
                          renderOption={(props, option) => (
                            <li {...props} key={option.id}>
                              {option.label}
                            </li>
                          )}
                          renderInput={params => (
                            <TextField
                              {...params}
                              fullWidth
                              label={t?.form?.fields?.status || 'Status'}
                              error={!!errors.status}
                              helperText={errors.status?.message}
                              sx={fieldSx}
                            />
                          )}
                        />
                      )}
                    />
                  </Grid>
                )}

                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='inspectorId'
                    control={control}
                    render={({ field: { value, onChange } }) => (
                      <Autocomplete
                        options={inspectors}
                        getOptionLabel={option => (lang === 'ar' ? option.fullNameAr : option.fullName)}
                        value={inspectors.find(inspector => inspector.id === value) || null}
                        onChange={(_, newValue) => {
                          onChange(newValue ? newValue.id : '')
                        }}
                        renderOption={(props, option) => (
                          <li {...props} key={option.id}>
                            {lang === 'ar' ? option.fullNameAr : option.fullName}
                          </li>
                        )}
                        renderInput={params => (
                          <TextField
                            {...params}
                            fullWidth
                            label={t?.form?.fields?.inspector || 'Inspector'}
                            error={!!errors.inspectorId}
                            helperText={errors.inspectorId?.message}
                            sx={fieldSx}
                          />
                        )}
                      />
                    )}
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='scheduledDate'
                    control={control}
                    render={({ field }) => (
                      <Box
                        sx={{
                          '& .react-datepicker': {
                            borderRadius: '0 !important'
                          }
                        }}
                      >
                        <AppReactDatepicker
                          showTimeSelect
                          timeFormat='HH:mm'
                          timeIntervals={15}
                          selected={field.value ? new Date(field.value) : null}
                          id='date-time-picker'
                          dateFormat='MM/dd/yyyy h:mm aa'
                          onChange={date => field.onChange(date)}
                          customInput={
                            <TextField
                              fullWidth
                              label={t?.form?.fields?.date || 'Inspection Date'}
                              sx={fieldSx}
                            />
                          }
                        />
                      </Box>
                    )}
                  />
                </Grid>
              </Grid>
            </Box>

            <Box sx={{ mt: 4 }}>
              <Divider sx={{ mb: 3 }} />
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                <Button 
                  type='button' 
                  variant='outlined' 
                  color='secondary' 
                  onClick={handleClose}
                  sx={{
                    borderRadius: '10px',
                    px: 4,
                    py: 1.5,
                    fontWeight: 600
                  }}
                >
                  {t?.common?.cancel || 'Cancel'}
                </Button>
                <PermissionGate permission={isEdit ? PERMISSIONS.INSPECTIONS.EDIT : PERMISSIONS.INSPECTIONS.CREATE}>
                  <Button 
                    type='submit' 
                    variant='contained' 
                    disabled={isSubmitting}
                    sx={{
                      borderRadius: '10px',
                      px: 4,
                      py: 1.5,
                      fontWeight: 600,
                      boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel) / 0.35)'
                    }}
                  >
                    {isSubmitting
                      ? t?.common?.saving || 'Saving...'
                      : t?.common?.save || 'Save'}
                  </Button>
                </PermissionGate>
              </Box>
            </Box>
          </form>
        </Box>
        </DialogContent>
      </Box>
    </Dialog>
  )
}

export default InspectionForm
