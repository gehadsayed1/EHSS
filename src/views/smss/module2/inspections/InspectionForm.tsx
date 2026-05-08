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
  Autocomplete
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'
import { CalendarRange, InspectionPanel, ListCheck } from 'lucide-react'

import { useDictionary } from '@/contexts/DictionaryContext'
import type { 
  InspectionDataType, 
  InspectionTemplateType,
  DepartmentType,
  SiteType,
  UserType 
} from '@/services/operations-safety-services/inspections'
import {
  addInspection,
  updateInspection,
  getInspectionTemplates,
  getDepartments,
  getSites,
  getInspectors
} from '@/services/operations-safety-services/inspections'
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

const InspectionForm = ({ open, setOpen, mode = 'add', initialData, onSuccess }: Props) => {
  const isEdit = mode === 'edit'
  const isAdd = mode === 'add'
  const dictionary = useDictionary()

  const [dateTime, setDateTime] = useState<Date | null | undefined>(new Date())

  const [templates, setTemplates] = useState<InspectionTemplateType[]>([])
  // Templates API
  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const result = await getInspectionTemplates() // Use global service directly
        setTemplates(result)
      } catch (error) {
        console.error('Failed to fetch templates', error)
      }
    }

    if (open && isAdd) {
      fetchTemplates()
    }
  }, [open, isAdd])

  const [locations, setLocations] = useState<SiteType[]>([])
  // Site API
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const result = await getSites() // Use global service directly
        setLocations(result)
      } catch (error) {
        console.error('Failed to fetch locations', error)
      }
    }

    if (open) fetchLocations()
  }, [open])

  const [departments, setDepartments] = useState<DepartmentType[]>([])
  // Departments API
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const result = await getDepartments() // Use global service directly
        setDepartments(result)
      } catch (error) {
        console.error('Failed to fetch departments', error)
      }
    }

    if (open) {
      fetchDepartments()
    }
  }, [open])

  const [inspectors, setInspectors] = useState<UserType[]>([])
  // Inspectors API
  useEffect(() => {
    const fetchInspectors = async () => {
      try {
        const result = await getInspectors() // Use global service directly
        setInspectors(result)
      } catch (error) {
        console.error('Failed to fetch inspectors', error)
      }
    }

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
        const { id, status, location, ...rest } = data
        const payload = {
          ...rest,
          location: location.en,
          locationAr: location.ar,
          scheduledDate: data.scheduledDate.toISOString()
        }
        // console.log(payload)
        const result = await addInspection(payload) // Use global service directly
        onSuccess && onSuccess()
        console.log('Successfully added:', result)
      } else {
        const { templateId, location, ...rest } = data
        const payload = {
          ...rest,
          location: location.en,
          locationAr: location.ar,
          scheduledDate: data.scheduledDate.toISOString(),
          status: Number(data.status)
        }
        // console.log(payload)
        const result = await updateInspection(payload) // Use global service directly
        onSuccess && onSuccess()
        console.log('Successfully updated:', result)
      }

      handleClose()
    } catch (error) {
      console.error('Submission error:', error)
    }
  }

  const inspectionStatuses = [
    { id: 1, label: dictionary['module_2'].inspections['inspection-statuses'].open },
    { id: 2, label: dictionary['module_2'].inspections['inspection-statuses']['in-progress'] },
    { id: 3, label: dictionary['module_2'].inspections['inspection-statuses'].pending },
    { id: 4, label: dictionary['module_2'].inspections['inspection-statuses'].closed }
  ]

  // console.log('Form Errors:', errors)

  return (
    <Dialog
      fullWidth
      open={open}
      onClose={handleClose}
      maxWidth='md'
      scroll='body'
      sx={{ '& .MuiDialog-paper': { background: 'var(--c1-bg-color)' } }}
    >
      <div className='[background:var(--c1-bg-linear)]'>
        <DialogTitle
          sx={{ paddingTop: '40px' }}
          variant='h4'
          className='flex gap-3 justify-center items-center sm:pbe-10 sm:pli-16'
        >
          <div className='flex items-start justify-center aspect-square w-14 p-3 bg-[var(--mui-palette-primary-main)] rounded-full'>
            <InspectionPanel className='w-8 h-8 text-[var(--mui-palette-primary-contrastText)]' />
          </div>
          <div className='max-sm:is-[80%] max-sm:text-center'>
            {isAdd
              ? dictionary['module_2'].inspections['add-new-inspection']
              : dictionary['module_2'].inspections['edit-inspection']}
          </div>
        </DialogTitle>

        <DialogContent sx={{ boxShadow: 0, p: 6 }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={5}>
              {isAdd && (
                <Grid size={{ xs: 12, sm: 6 }}>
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
                        renderInput={params => (
                          <TextField
                            {...params}
                            fullWidth
                            label={dictionary['module_2'].inspections['template-name']}
                            error={!!errors.templateId}
                            helperText={errors.templateId?.message}
                          />
                        )}
                      />
                    )}
                  />
                </Grid>
              )}

              <Grid size={{ xs: 12, sm: 6 }}>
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
                      renderInput={params => (
                        <TextField
                          {...params}
                          fullWidth
                          label={dictionary['module_2'].inspections['inspection-location']}
                          // عرض الخطأ إذا كان أي من الحقلين داخله فارغاً
                          error={!!errors.location?.en}
                          helperText={errors.location?.en?.message}
                        />
                      )}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name='departmentId'
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <Autocomplete
                      options={departments}
                      getOptionLabel={option => (lang === 'ar' ? option.nameAr : option.name)}
                      value={departments.find(department => department.id === value) || null}
                      onChange={(_, newValue) => {
                        onChange(newValue ? newValue.id : '')
                      }}
                      renderInput={params => (
                        <TextField
                          {...params}
                          fullWidth
                          label={dictionary['module_2'].inspections['inspection-department']}
                          error={!!errors.departmentId}
                          helperText={errors.departmentId?.message}
                        />
                      )}
                    />
                  )}
                />
              </Grid>

              {isEdit && (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='status'
                    control={control}
                    render={({ field }) => (
                      <Autocomplete
                        options={inspectionStatuses}
                        getOptionLabel={option => option.label}
                        // نجد العنصر في المصفوفة بناءً على الرقم المخزن في field.value
                        value={inspectionStatuses.find(s => s.id === field.value) || null}
                        onChange={(_, newValue) => {
                          // نحدث الـ Form بالـ id (الرقم) فقط
                          field.onChange(newValue ? newValue.id : undefined)
                        }}
                        renderInput={params => (
                          <TextField
                            {...params}
                            fullWidth
                            label={dictionary['module_2'].inspections['inspection-status']}
                            error={!!errors.status}
                            helperText={errors.status?.message}
                          />
                        )}
                      />
                    )}
                  />
                </Grid>
              )}

              <Grid size={{ xs: 12, sm: 6 }}>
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
                      renderInput={params => (
                        <TextField
                          {...params}
                          fullWidth
                          label={dictionary['module_2'].inspections['inspection-inspector']}
                          error={!!errors.inspectorId}
                          helperText={errors.inspectorId?.message}
                        />
                      )}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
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
                        customInput={<CustomInput label={dictionary['module_2'].inspections['scheduled-date']} />}
                      />
                    </Box>
                  )}
                />
              </Grid>
            </Grid>

            <Box sx={{ mt: 6 }}>
              <Divider />
              <CardActions sx={{ justifyContent: 'end', pt: 4, px: 0 }}>
                <Button type='submit' variant='contained' disabled={isSubmitting}>
                  {isSubmitting
                    ? dictionary['module_2'].settings['inspection-types'].saving
                    : dictionary['module_2'].settings['inspection-types'].save}
                </Button>
                <Button type='button' variant='outlined' color='secondary' onClick={handleClose}>
                  {dictionary['module_2'].settings['inspection-types'].cancel}
                </Button>
              </CardActions>
            </Box>
          </form>
        </DialogContent>
      </div>
    </Dialog>
  )
}

export default InspectionForm
