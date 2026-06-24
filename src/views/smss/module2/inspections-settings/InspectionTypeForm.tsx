/* eslint-disable */
'use client'

import { useEffect } from 'react'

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
  FormControlLabel
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'
import { CalendarRange } from 'lucide-react'

import { useDictionary } from '@/contexts/DictionaryContext'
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
            <CalendarRange className='w-8 h-8 text-[var(--mui-palette-primary-contrastText)]' />
          </div>
          <div className='max-sm:is-[80%] max-sm:text-center'>
            {isAdd
              ? dictionary['module_2'].settings['inspection-types']['add-new-inspection-type']
              : dictionary['module_2'].settings['inspection-types']['edit-inspection-type']}
          </div>
        </DialogTitle>

        <DialogContent sx={{ boxShadow: 0, p: 6 }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={5}>
              {isEdit && (
                <Grid size={{ xs: 12 }}>
                  <Controller
                    name='isActive'
                    control={control}
                    render={({ field }) => (
                      <FormControlLabel
                        labelPlacement='start'
                        label={dictionary['module_2'].settings['inspection-types']['active-status']}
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
                      dir={langValue === 'ar' ? 'rtl' : 'ltr'}
                      label={dictionary['module_2'].critical[66]}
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
                      dir={langValue === 'ar' ? 'rtl' : 'ltr'}
                      label={dictionary['module_2'].critical[67]}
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
                      dir={langValue === 'ar' ? 'rtl' : 'ltr'}
                      label={dictionary['module_2'].critical[68]}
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
                      dir={langValue === 'ar' ? 'rtl' : 'ltr'}
                      label={dictionary['module_2'].critical[69]}
                      error={!!errors.description}
                      helperText={errors.description?.message}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name='frequencyDays'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      type='number'
                      label={dictionary['module_2'].critical[71]}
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
                      label={dictionary['module_2'].critical[70]}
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

export default InspectionTypeForm
