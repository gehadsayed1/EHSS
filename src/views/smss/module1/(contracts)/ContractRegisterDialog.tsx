'use client'

import { Dialog, DialogTitle, TextField, MenuItem, Button, InputAdornment, Autocomplete } from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import classNames from 'classnames'
import { FileText } from 'lucide-react'
import * as v from 'valibot'

import { valibotResolver } from '@hookform/resolvers/valibot'

import { useDictionary } from '@/contexts/DictionaryContext'
import FileUploader from '@/components/ssmsComponents/FileUploader'
import { useSettings } from '@/@core/hooks/useSettings'

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
}

export const contractSchema = (dictionary: any) =>
  v.object({
    contractType: v.pipe(v.string(), v.nonEmpty(dictionary['module_1'].contracts.validation.contractType)),
    contractingParty: v.pipe(v.string(), v.nonEmpty(dictionary['module_1'].contracts.validation.contractingParty)),
    contractNumber: v.pipe(v.string(), v.nonEmpty(dictionary['module_1'].contracts.validation.contractNumber)),
    startDate: v.pipe(v.string(), v.nonEmpty(dictionary['module_1'].contracts.validation.startDate)),
    endDate: v.pipe(v.string(), v.nonEmpty(dictionary['module_1'].contracts.validation.endDate)),
    contractValue: v.optional(v.string()),
    status: v.pipe(v.string(), v.nonEmpty(dictionary['module_1'].contracts.validation.status)),
    attachments: v.pipe(
      v.array(v.instance(File)),
      v.minLength(1, dictionary['module_1'].contracts.validation.attachments)
    )
  })

export default function ContractRegisterDialog({ open, setOpen }: Props) {
  const dictionary = useDictionary()
  const { settings } = useSettings()

  const schema = contractSchema(dictionary)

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
      contractType: '',
      contractingParty: '',
      contractNumber: '',
      startDate: '',
      endDate: '',
      contractValue: '',
      status: '',
      attachments: []
    }
  })

  const t = dictionary['module_1'].contracts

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
                <FileText className='w-8 h-8 text-[var(--mui-palette-primary-contrastText)]' />
              </div>
              <div>{t.title}</div>
            </DialogTitle>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className='grid grid-cols-1 md:grid-cols-2 gap-6 p-6 w-full max-w-[1200px] m-auto'
            >
              <Controller
                name='contractType'
                control={control}
                render={({ field: { onChange, value, ...field } }) => {
                  const contractTypes = Object.entries(t.types).map(([key, label]) => ({
                    id: key,
                    label: label as string
                  }))

                  const selectedType = contractTypes.find(type => type.id === value) || null

                  return (
                    <Autocomplete
                      {...field}
                      options={contractTypes}
                      getOptionLabel={option => option.label || ''}
                      isOptionEqualToValue={(option, val) => option.id === val.id}
                      value={selectedType}
                      onChange={(_, newValue) => {
                        onChange(newValue ? newValue.id : '')
                      }}
                      renderInput={params => (
                        <TextField
                          {...params}
                          fullWidth
                          label={t.fields.contractType}
                          error={!!errors.contractType}
                          helperText={errors.contractType?.message}
                        />
                      )}
                    />
                  )
                }}
              />

              <Controller
                name='contractingParty'
                control={control}
                render={({ field: { onChange, value, ...field } }) => {
                  const parties = [
                    { id: 'party1', label: 'الجهة الخارجية 1' },
                    { id: 'party2', label: 'الجهة الخارجية 2' }
                  ]

                  const selectedOption = parties.find(p => p.id === value) || null

                  return (
                    <Autocomplete
                      {...field}
                      options={parties}
                      getOptionLabel={option => option.label || ''}
                      isOptionEqualToValue={(option, value) => option.id === value.id}
                      onChange={(_, newValue) => onChange(newValue ? newValue.id : '')}
                      value={selectedOption}
                      renderInput={params => (
                        <TextField
                          {...params}
                          fullWidth
                          label={t.fields.contractingParty}
                          error={!!errors.contractingParty}
                          helperText={errors.contractingParty?.message}
                        />
                      )}
                    />
                  )
                }}
              />

              <Controller
                name='contractNumber'
                control={control}
                render={({ field }) => (
                  <TextField
                    fullWidth
                    label={t.fields.contractNumber}
                    placeholder={t.placeholders.contractNumber}
                    error={!!errors.contractNumber}
                    helperText={errors.contractNumber?.message}
                    {...field}
                  />
                )}
              />

              <Controller
                name='startDate'
                control={control}
                render={({ field }) => (
                  <TextField
                    type='date'
                    fullWidth
                    label={t.fields.startDate}
                    InputLabelProps={{ shrink: true }}
                    error={!!errors.startDate}
                    helperText={errors.startDate?.message}
                    {...field}
                  />
                )}
              />

              <Controller
                name='endDate'
                control={control}
                render={({ field }) => (
                  <TextField
                    type='date'
                    fullWidth
                    label={t.fields.endDate}
                    InputLabelProps={{ shrink: true }}
                    error={!!errors.endDate}
                    helperText={errors.endDate?.message}
                    {...field}
                  />
                )}
              />

              <Controller
                name='contractValue'
                control={control}
                render={({ field }) => (
                  <TextField
                    type='number'
                    fullWidth
                    label={t.fields.contractValue}
                    placeholder='0.00'
                    slotProps={{
                      input: {
                        readOnly: true,
                        startAdornment: (
                          <InputAdornment
                            position='start'
                            sx={{
                              marginTop: '0 !important',
                              alignSelf: 'center'
                            }}
                          >
                            $
                          </InputAdornment>
                        )
                      }
                    }}
                    {...field}
                  />
                )}
              />

              <Controller
                name='status'
                control={control}
                render={({ field: { onChange, value, ...field } }) => (
                  <Autocomplete
                    {...field}
                    options={Object.keys(t.status) as Array<keyof typeof t.status>}
                    getOptionLabel={option => {
                      const key = option as keyof typeof t.status

                      return t.status[key] || ''
                    }}
                    value={value || null}
                    onChange={(_, newValue) => onChange(newValue)}
                    renderInput={params => (
                      <TextField
                        {...params}
                        fullWidth
                        label={t.fields.status}
                        error={!!errors.status}
                        helperText={errors.status?.message}
                      />
                    )}
                  />
                )}
              />

              <Controller
                name='attachments'
                control={control}
                render={({ field, fieldState }) => (
                  <div className='flex flex-col'>
                    <FileUploader
                      onChange={field.onChange}
                      label={t.fields.attachments}
                      error={fieldState.error?.message}
                    />
                  </div>
                )}
              />

              {/* الأزرار */}
              <div className='flex gap-4 md:col-span-2 justify-end mt-4'>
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
