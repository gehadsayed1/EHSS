/* eslint-disable */
'use client'

import { useEffect, useState } from 'react'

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
import { Form } from 'lucide-react'

import { useDictionary } from '@/contexts/DictionaryContext'
import {
  addInspectionTemplate,
  getInspectionChecklists,
  getInspectionTypes,
  InspectionChecklistsDataType,
  InspectionTypesDataType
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

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  onSuccess?: () => void
}

const InspectionTemplateForm = ({ open, setOpen, onSuccess }: Props) => {
  const dictionary = useDictionary()

  const [inspectionTypes, setInspectionTypes] = useState<InspectionTypesDataType[]>([])
  // Inspection Types API
  useEffect(() => {
    const fetchInspectionTypes = async () => {
      try {
        const result = await getInspectionTypes()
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
  // Inspection Checklists API
  useEffect(() => {
    const fetchInspectionChecklists = async () => {
      try {
        const result = await getInspectionChecklists()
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

  const handleClose = () => {
    setOpen(false)
  }

  const onSubmit = async (data: InspectionTemplateSchemaType) => {
    // console.log(data)
    try {
      const result = await addInspectionTemplate(data)
      console.log('Successfully added:', result)
      onSuccess && onSuccess()
      handleClose()
    } catch (error) {
      console.error('Submission error:', error)
    }
  }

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
          <div className='flex items-start justify-center aspect-square w-14 p-3 bg-(--mui-palette-primary-main) rounded-full'>
            <Form className='w-8 h-8 text-(--mui-palette-primary-contrastText)' />
          </div>
          <div className='max-sm:is-[80%] max-sm:text-center'>
            {dictionary['module_2'].inspections['add-new-inspection-template']}
          </div>
        </DialogTitle>

        <DialogContent sx={{ boxShadow: 0, p: 6 }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={5}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name='nameAr'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      dir={lang === 'ar' ? 'rtl' : 'ltr'}
                      label={dictionary['module_2'].inspections['name-ar']}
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
                      dir={lang === 'ar' ? 'rtl' : 'ltr'}
                      label={dictionary['module_2'].inspections['name-en']}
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
                      dir={lang === 'ar' ? 'rtl' : 'ltr'}
                      label={dictionary['module_2'].inspections['description-ar']}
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
                      dir={lang === 'ar' ? 'rtl' : 'ltr'}
                      label={dictionary['module_2'].inspections['description-en']}
                      error={!!errors.description}
                      helperText={errors.description?.message}
                    />
                  )}
                />
              </Grid>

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
                      renderInput={params => (
                        <TextField
                          {...params}
                          fullWidth
                          label={dictionary['module_2'].inspections['inspection-type']}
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
                      renderInput={params => (
                        <TextField
                          {...params}
                          fullWidth
                          label={dictionary['module_2'].inspections['inspection-checklist']}
                          error={!!errors.checklistId}
                          helperText={errors.checklistId?.message}
                        />
                      )}
                    />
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
                    : dictionary['module_2'].settings['inspection-types'].save}{' '}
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

export default InspectionTemplateForm
