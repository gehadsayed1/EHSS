'use client'

import { useEffect, useState } from 'react'

import { Dialog, DialogTitle, TextField, Button, Autocomplete, Chip } from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import classNames from 'classnames'
import { Building2 } from 'lucide-react'

import { valibotResolver } from '@hookform/resolvers/valibot'

import { toast } from 'react-toastify'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useSettings } from '@/@core/hooks/useSettings'
import type { ExternalEntitiesSchemaType } from '@/types/smss/companyDataModule/externalEntitiesTypes'
import { externalEntitiesSchema } from '@/types/smss/companyDataModule/externalEntitiesTypes'
import { formatDatesForInput } from '../(contracts)/ContractRegisterDialog'
import { externalEntitiesService } from '@/services/(companyDataModule)/externalEntitiesService'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  refetch: () => void
  externalEntitydata?: any
  mode?: 'add' | 'edit'
}

export default function ExternalEntitiesRegisterDialog({
  open,
  setOpen,
  externalEntitydata,
  refetch,
  mode = 'add'
}: Props) {
  const dictionary = useDictionary()
  const { settings } = useSettings()

  const shared = dictionary['shared']
  const t = dictionary['module_1'].entities
  const schema = externalEntitiesSchema(t)

  const handleClose = () => {
    setOpen(false)
  }

  const {
    control,

    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors }
  } = useForm<ExternalEntitiesSchemaType>({
    resolver: valibotResolver(schema),
    defaultValues: {
      name: '',
      nameAr: '',
      entityType: '',
      contactPerson: '',
      phoneNumber: '',
      email: '',
      address: '',
      addressAr: '',
      isActive: true
    }
  })

  useEffect(() => {
    if (externalEntitydata && open) {
      reset(formatDatesForInput({ ...externalEntitydata, entityType: externalEntitydata?.entityType?.toLowerCase() }))
      console.log(externalEntitydata)
    }
  }, [externalEntitydata, reset, open])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const onSubmit = async (formData: ExternalEntitiesSchemaType) => {
    setIsSubmitting(true)

    try {
      let response = null

      const payload = {
        ...formData
      }

      console.log(payload)

      if (externalEntitydata && externalEntitydata.id) {
        response = await externalEntitiesService.updateExternalEntity(externalEntitydata.id, {
          ...payload,
          id: externalEntitydata.id
        })
      } else {
        response = await externalEntitiesService.createExternalEntity(payload)
      }

      if (response) {
        toast.success(shared.messages.success)
        handleClose()
        if (refetch) refetch()
      }
    } catch (error: any) {
      console.error('Submission error:', error)

      toast.error(shared.messages.error + ': ' + (error.response?.data?.message || error.message))
    } finally {
      setIsSubmitting(false)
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
              {/* Name EN */}
              <Controller
                name='name'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={t.fields.name}
                    error={!!errors.name}
                    helperText={errors.name?.message}
                  />
                )}
              />

              {/* Name AR */}
              <Controller
                name='nameAr'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={t.fields.nameAr}
                    error={!!errors.nameAr}
                    helperText={errors.nameAr?.message}
                  />
                )}
              />

              {/* Entity Type (Autocomplete ✔) */}
              <Controller
                name='entityType'
                control={control}
                render={({ field: { onChange, value } }) => {
                  const options = Object.entries(t.types).map(([key, label]) => ({
                    id: key,
                    label: label as string
                  }))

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

              {/* Contact Person */}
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

              {/* Phone */}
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

              {/* Email */}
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

              {/* Address EN */}
              <Controller
                name='address'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    value={field.value ?? ''}
                    fullWidth
                    multiline
                    minRows={2}
                    label={t.fields.address}
                    error={!!errors.address}
                    helperText={errors.address?.message}
                  />
                )}
              />

              {/* Address AR */}
              <Controller
                name='addressAr'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    value={field.value ?? ''}
                    fullWidth
                    multiline
                    minRows={2}
                    label={t.fields.addressAr}
                    error={!!errors.addressAr}
                    helperText={errors.addressAr?.message}
                  />
                )}
              />

              {/* isActive (Autocomplete بدل Select ✔) */}
              <Controller
                name='isActive'
                control={control}
                render={({ field: { onChange, value } }) => {
                  const options = [
                    { id: true, label: t.status.active },
                    { id: false, label: t.status.inactive }
                  ]

                  return (
                    <Autocomplete
                      options={options}
                      getOptionLabel={option => option.label}
                      value={options.find(opt => opt.id === value) || null}
                      onChange={(_, newValue) => onChange(newValue?.id ?? true)}
                      renderInput={params => (
                        <TextField
                          {...params}
                          label={t.fields.status}
                          error={!!errors.isActive}
                          helperText={errors.isActive?.message}
                        />
                      )}
                    />
                  )
                }}
              />

              {/* Actions */}
              <div className='flex gap-4 md:col-span-2 justify-end mt-4'>
                <Button variant='outlined' color='secondary' onClick={handleClose}>
                  {dictionary['shared'].Cancel}
                </Button>

                <PermissionGate permission={PERMISSIONS.EXTERNAL.SEND}>
                  <Button variant='contained' type='submit'>
                    {mode === 'edit' ? dictionary['module_1'].entities.actions.save : t.actions.register}
                  </Button>
                </PermissionGate>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Dialog>
  )
}
