'use client'

import { Dialog, DialogTitle, TextField, MenuItem, Button, Typography } from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import classNames from 'classnames'
import { Award } from 'lucide-react'
import * as v from 'valibot'

import { valibotResolver } from '@hookform/resolvers/valibot'

import { useDictionary } from '@/contexts/DictionaryContext'
import FileUploader from '@/components/ssmsComponents/FileUploader'
import { useSettings } from '@/@core/hooks/useSettings'

type Props = {
  open: boolean
  handleClose: () => void
  setOpen: (open: boolean) => void
}

export const licenseSchema = (dictionary: any) =>
  v.object({
    licenseType: v.pipe(v.string(), v.nonEmpty(dictionary['module_1'].licenses.validation.licenseType)),

    licenseNumber: v.pipe(v.string(), v.nonEmpty(dictionary['module_1'].licenses.validation.licenseNumber)),

    issuingAuthority: v.pipe(v.string(), v.nonEmpty(dictionary['module_1'].licenses.validation.issuingAuthority)),

    issueDate: v.pipe(v.string(), v.nonEmpty(dictionary['module_1'].licenses.validation.issueDate)),

    expiryDate: v.pipe(v.string(), v.nonEmpty(dictionary['module_1'].licenses.validation.expiryDate)),

    renewalDate: v.optional(v.string()),

    status: v.pipe(v.string(), v.nonEmpty(dictionary['module_1'].licenses.validation.status)),

    attachments: v.pipe(
      v.array(v.instance(File)),
      v.minLength(1, dictionary['module_1'].licenses.validation.attachments)
    )
  })

export default function LicenseRegisterDialog({ open, setOpen }: Props) {
  const dictionary = useDictionary()
  const { settings } = useSettings()

  const schema = licenseSchema(dictionary)

  type FormValues = v.InferOutput<typeof schema>

  const handleClose = () => {
    setOpen(false)
  }

  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm<FormValues>({
    resolver: valibotResolver(schema),
    defaultValues: {
      licenseType: '',
      licenseNumber: '',
      issuingAuthority: '',
      issueDate: '',
      expiryDate: '',
      renewalDate: '',
      status: '',
      attachments: []
    }
  })

  const t = dictionary['module_1'].licenses

  const onSubmit = (data: FormValues) => {
    console.log(data)
  }

  return (
    <Dialog
      fullWidth
      open={open}
      onClose={handleClose}
      maxWidth='md'
      scroll='body'
      sx={{
        '& .MuiDialog-paper': {
          background: 'var(--c1-bg-color)'
        }
      }}
    >
      <div className='flex bs-full justify-center'>
        <div
          className={classNames(
            'flex bs-full items-start justify-center flex-1 relative [background:var(--c1-bg-linear)]',
            {
              'border-ie': settings.skin === 'bordered'
            }
          )}
        >
          <div className='flex flex-1 flex-col'>
            <DialogTitle sx={{ paddingTop: '40px' }} variant='h4' className='flex gap-2 justify-center items-center'>
              <div className='flex items-center justify-center aspect-square w-14 p-3 bg-[var(--mui-palette-primary-main)] rounded-full'>
                <Award className='w-8 h-8 text-[var(--mui-palette-primary-contrastText)]' />
              </div>
              <div>{t.title}</div>
            </DialogTitle>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className='grid grid-cols-1 md:grid-cols-2 gap-6 p-6 w-full max-w-[1200px] m-auto'
            >
              {/* License Type */}
              <Controller
                name='licenseType'
                control={control}
                render={({ field }) => (
                  <TextField
                    select
                    error={!!errors.licenseType}
                    fullWidth
                    label={t.fields.licenseType}
                    helperText={errors.licenseType?.message}
                    {...field}
                  >
                    {Object.entries(t.types).map(([key, value]) => (
                      <MenuItem key={key} value={key}>
                        {value as string}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />

              {/* License Number */}
              <Controller
                name='licenseNumber'
                control={control}
                render={({ field }) => (
                  <TextField
                    helperText={errors.licenseNumber?.message}
                    fullWidth
                    error={!!errors.licenseNumber}
                    label={t.fields.licenseNumber}
                    placeholder={t.placeholders.licenseNumber}
                    {...field}
                  />
                )}
              />

              {/* Issuing Authority */}
              <Controller
                name='issuingAuthority'
                control={control}
                render={({ field }) => (
                  <TextField
                    helperText={errors.issuingAuthority?.message}
                    select
                    error={!!errors.issuingAuthority}
                    fullWidth
                    label={t.fields.issuingAuthority}
                    {...field}
                  >
                    <MenuItem value='external1'>Authority 1</MenuItem>
                    <MenuItem value='external2'>Authority 2</MenuItem>
                  </TextField>
                )}
              />

              {/* Dates */}
              <Controller
                name='issueDate'
                control={control}
                render={({ field }) => (
                  <TextField
                    helperText={errors.issueDate?.message}
                    type='date'
                    error={!!errors.issueDate}
                    fullWidth
                    label={t.fields.issueDate}
                    InputLabelProps={{ shrink: true }}
                    {...field}
                  />
                )}
              />

              <Controller
                name='expiryDate'
                control={control}
                render={({ field }) => (
                  <TextField
                    helperText={errors.expiryDate?.message}
                    type='date'
                    error={!!errors.expiryDate}
                    fullWidth
                    label={t.fields.expiryDate}
                    {...field}
                  />
                )}
              />

              <Controller
                name='renewalDate'
                control={control}
                render={({ field }) => (
                  <TextField
                    helperText={errors.renewalDate?.message}
                    error={!!errors.renewalDate}
                    type='date'
                    fullWidth
                    label={t.fields.renewalDate}
                    {...field}
                  />
                )}
              />

              {/* Status */}
              <Controller
                name='status'
                control={control}
                render={({ field }) => (
                  <TextField
                    helperText={errors.status?.message}
                    select
                    error={!!errors.status}
                    fullWidth
                    label={t.fields.status}
                    {...field}
                  >
                    {Object.entries(t.statusOptions).map(([key, value]) => (
                      <MenuItem key={key} value={key}>
                        {value as string}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />

              {/* File Upload */}
              <Controller
                name='attachments'
                control={control}
                render={({ field, fieldState }) => (
                  <div className='flex flex-col'>
                    <FileUploader
                      onChange={field.onChange}
                      label={dictionary['module_1'].safetyPolicy.fields.companyLogo}
                      error={fieldState.error?.message}
                    />
                    {/* {fieldState.error && <FormHelperText error>{fieldState.error.message}</FormHelperText>} */}
                  </div>
                )}
              />

              {/* Alert */}
              <div className='md:col-span-2'>
                <Typography variant='body2' color='warning.main'>
                  ⚠ {t.alerts.renewal}
                </Typography>
              </div>

              {/* Actions */}
              <div className='flex gap-4 md:col-span-2 justify-end'>
                <Button variant='outlined' onClick={handleClose}>
                  {t.actions.cancel}
                </Button>
                <Button variant='contained' type='submit'>
                  {t.actions.save}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Dialog>
  )
}
