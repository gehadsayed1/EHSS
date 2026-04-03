'use client'

import { useState } from 'react'

import { Dialog, DialogTitle, TextField, Button, Autocomplete, Chip } from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import classNames from 'classnames'
import { Building2 } from 'lucide-react'
import * as v from 'valibot'

import { valibotResolver } from '@hookform/resolvers/valibot'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useSettings } from '@/@core/hooks/useSettings'

export const entitySchema = (dictionary: any) =>
  v.object({
    entityName: v.pipe(v.string(), v.nonEmpty(dictionary['module_1'].entities.validation.entityName)),
    entityType: v.pipe(v.string(), v.nonEmpty(dictionary['module_1'].entities.validation.entityType)),
    contactPerson: v.pipe(v.string(), v.nonEmpty(dictionary['module_1'].entities.validation.contactPerson)),
    phoneNumber: v.pipe(v.string(), v.nonEmpty(dictionary['module_1'].entities.validation.phoneNumber)),
    email: v.pipe(
      v.string(),
      v.nonEmpty(dictionary['module_1'].entities.validation.email),
      v.email(dictionary['module_1'].entities.validation.emailInvalid)
    ),
    username: v.optional(v.string()),
    permissions: v.pipe(v.array(v.string()), v.minLength(1, dictionary['module_1'].entities.validation.permissions))
  })
type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  data?: any
  mode?: 'add' | 'edit'
}

export default function ExternalEntitiesRegisterDialog({ open, setOpen, data, mode = 'add' }: Props) {
  const dictionary = useDictionary()
  const { settings } = useSettings()

  const t = dictionary['module_1'].entities
  const schema = entitySchema(dictionary)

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
      entityName: data?.entityName || '',
      entityType: data?.entityType || '',
      contactPerson: data?.contactPerson || '',
      phoneNumber: data?.phoneNumber || '',
      email: data?.email || '',
      username: data?.username || '',
      permissions: data?.permissions || []
    }
  })

  const onSubmit = (formData: FormValues) => {
    console.log('Submitted Data:', formData)

    handleClose()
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
      <div className='flex bs-full justify-center'>
        <div
          className={classNames(
            'flex bs-full items-start justify-center flex-1 relative [background:var(--c1-bg-linear)]',
            { 'border-ie': settings.skin === 'bordered' }
          )}
        >
          <div className='flex flex-1 flex-col'>
            <DialogTitle sx={{ paddingTop: '40px' }} variant='h4' className='flex gap-3 justify-center items-center'>
              <div className='flex items-center justify-center aspect-square w-14 p-3 bg-[var(--mui-palette-primary-main)] rounded-full'>
                <Building2 className='w-8 h-8 text-[var(--mui-palette-primary-contrastText)]' />
              </div>
              <div>{mode === 'edit' ? t.actions.edit_entity : t.actions.register}</div>
            </DialogTitle>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className='grid grid-cols-1 md:grid-cols-2 gap-6 p-6 w-full max-w-[1200px] m-auto'
            >
              <Controller
                name='entityName'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={t.fields.entityName}
                    error={!!errors.entityName}
                    helperText={errors.entityName?.message}
                  />
                )}
              />

              <Controller
                name='entityType'
                control={control}
                render={({ field: { onChange, value } }) => {
                  const options = Object.entries(t.types).map(([key, label]) => ({ id: key, label: label as string }))

                  return (
                    <Autocomplete
                      options={options}
                      getOptionLabel={option => option.label}
                      value={options.find(opt => opt.id === value) || null}
                      onChange={(_, newValue) => onChange(newValue?.id || '')}
                      renderInput={params => (
                        <TextField
                          {...params}
                          label={t.fields.entityType}
                          error={!!errors.entityType}
                          helperText={errors.entityType?.message}
                        />
                      )}
                    />
                  )
                }}
              />

              <Controller
                name='contactPerson'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={t.fields.contactPerson}
                    error={!!errors.contactPerson}
                    helperText={errors.contactPerson?.message}
                  />
                )}
              />

              <Controller
                name='phoneNumber'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={t.fields.phoneNumber}
                    error={!!errors.phoneNumber}
                    helperText={errors.phoneNumber?.message}
                  />
                )}
              />

              <Controller
                name='email'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={t.fields.email}
                    error={!!errors.email}
                    helperText={errors.email?.message}
                  />
                )}
              />

              <Controller
                name='username'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={t.fields.username}
                    placeholder='e.g. gov_admin_01'
                    error={!!errors.username}
                    helperText={errors.username?.message}
                  />
                )}
              />

              <Controller
                name='permissions'
                control={control}
                render={({ field: { onChange, value } }) => {
                  const permissionOptions = Object.entries(t.permission_labels).map(([key, label]) => ({
                    id: key,
                    label: label as string
                  }))

                  const selectedValues = permissionOptions.filter(opt => (value as string[])?.includes(opt.id))

                  return (
                    <Autocomplete
                      multiple
                      className='md:col-span-2'
                      options={permissionOptions}
                      getOptionLabel={option => option.label}
                      isOptionEqualToValue={(option, val) => option.id === val.id}
                      value={selectedValues}
                      onChange={(_, newValue) => {
                        onChange(newValue.map(item => item.id))
                      }}
                      renderInput={params => (
                        <TextField
                          {...params}
                          fullWidth
                          label={t.fields.permissions}
                          error={!!errors.permissions}
                          helperText={errors.permissions?.message}
                        />
                      )}
                      renderTags={(tagValue, getTagProps) =>
                        tagValue.map((option, index) => {
                          const { key, ...tagProps } = getTagProps({ index })

                          return (
                            <Chip
                              key={key}
                              label={option.label}
                              {...tagProps}
                              size='small'
                              color='primary'
                              variant='outlined'
                            />
                          )
                        })
                      }
                    />
                  )
                }}
              />

              <div className='flex gap-4 md:col-span-2 justify-end mt-4'>
                <Button variant='outlined' color='secondary' onClick={handleClose}>
                  {dictionary['shared'].Cancel}
                </Button>
                <Button variant='contained' type='submit'>
                  {mode === 'edit' ? dictionary['module_1'].entities.actions.save : t.actions.register}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Dialog>
  )
}
