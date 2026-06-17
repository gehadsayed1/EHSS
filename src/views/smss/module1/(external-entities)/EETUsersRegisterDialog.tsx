'use client'

import { useEffect, useState } from 'react'

import { Dialog, DialogTitle, TextField, Button, Autocomplete, Chip, InputAdornment, IconButton } from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import classNames from 'classnames'
import { Building2, UserPlus } from 'lucide-react'

import { valibotResolver } from '@hookform/resolvers/valibot'

import { toast } from 'react-toastify'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useSettings } from '@/@core/hooks/useSettings'
import type {
  entityUserSchemaType,
  ExternalEntitiesSchemaType
} from '@/types/smss/companyDataModule/externalEntitiesTypes'
import { entityUserSchema, externalEntitiesSchema } from '@/types/smss/companyDataModule/externalEntitiesTypes'
import { formatDatesForInput } from '../(contracts)/ContractRegisterDialog'
import { externalEntitiesService } from '@/services/(companyDataModule)/externalEntitiesService'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  refetch: () => void
  externalEntityUserdata?: any
  externalEntityId?: string
  mode?: 'add' | 'edit'
}

export default function EETUsersRegisterDialog({
  open,
  setOpen,
  externalEntityUserdata,
  refetch,
  externalEntityId,
  mode = 'add'
}: Props) {
  const dictionary = useDictionary()
  const { settings } = useSettings()

  const shared = dictionary['shared']
  const t = dictionary['module_1'].entities.entityUsers
  const tUsers = dictionary['module_1'].entities.entityUsers
  const schema = entityUserSchema(dictionary.module_1.entities.entityUsers)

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
  } = useForm<entityUserSchemaType>({
    resolver: valibotResolver(schema),
    defaultValues: {
      externalEntityId: '',

      fullName: '',
      fullNameAr: '',

      email: '',
      password: '',

      phoneNumber: '',

      permissionLevel: undefined,
      position: undefined,

      isPrimary: false
    }
  })

  useEffect(() => {
    if (externalEntityUserdata && open) {
      reset(
        formatDatesForInput({
          ...externalEntityUserdata,
          entityType: externalEntityUserdata?.entityType?.toLowerCase()
        })
      )
    }
  }, [externalEntityUserdata, reset, open])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const onSubmit = async (formData: entityUserSchemaType) => {
    setIsSubmitting(true)

    try {
      let response = null

      const payload = {
        ...formData,
        externalEntityId: externalEntityId
      }

      console.log(payload)

      if (externalEntityUserdata && externalEntityUserdata.id) {
        response = await externalEntitiesService.updateExternalEntityUser(externalEntityUserdata.id, {
          ...payload,
          id: externalEntityUserdata.id
        })
      } else {
        response = await externalEntitiesService.createExternalEntityUser(payload)
      }

      if (response) {
        toast.success(shared.messages.success)
        handleClose()
        if (refetch) refetch()
      }
    } catch (error: any) {
      console.error('Submission error:', error)
      toast.error(error.response?.data?.message || shared.messages.error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const [isPasswordShown, setIsPasswordShown] = useState(false)
  const [errorState, setErrorState] = useState<any | null>(null)
  const handleClickShowPassword = () => setIsPasswordShown(show => !show)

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
                <UserPlus className='w-8 h-8 text-[var(--mui-palette-primary-contrastText)]' />{' '}
              </div>
              <div>{mode === 'edit' ? t.addUser.editTitle : t.addUser.title}</div>
            </DialogTitle>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className='grid grid-cols-1 md:grid-cols-2 gap-6 p-6 w-full max-w-[1200px] m-auto'
            >
              {/* Full Name EN */}
              <Controller
                name='fullName'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={t.fields.fullName}
                    error={!!errors.fullName}
                    helperText={errors.fullName?.message}
                  />
                )}
              />

              {/* Full Name AR */}
              <Controller
                name='fullNameAr'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={t.fields.fullNameAr}
                    error={!!errors.fullNameAr}
                    helperText={errors.fullNameAr?.message}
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

              {/* Password */}
              {externalEntityId && (
                <Controller
                  name='password'
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      sx={{
                        '& .MuiFilledInput-root': {
                          backgroundColor: 'rgb(var(--mui-palette-primary-mainChannel) / 0.04)'
                        }
                      }}
                      label={t.fields.password}
                      error={!!errors.password}
                      helperText={errors.password?.message}
                      id='login-password'
                      type={isPasswordShown ? 'text' : 'password'}
                      onChange={e => {
                        field.onChange(e.target.value)
                        errorState !== null && setErrorState(null)
                      }}
                      slotProps={{
                        input: {
                          endAdornment: (
                            <InputAdornment position='end'>
                              <IconButton
                                size='small'
                                edge='end'
                                onClick={handleClickShowPassword}
                                onMouseDown={e => e.preventDefault()}
                                aria-label='toggle password visibility'
                              >
                                <i className={isPasswordShown ? 'ri-eye-off-line' : 'ri-eye-line'} />
                              </IconButton>
                            </InputAdornment>
                          )
                        }
                      }}
                      {...(errors.password && { error: true, helperText: errors.password.message })}
                    />
                  )}
                />
              )}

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

              {/* Permission Level */}
              <Controller
                name='permissionLevel'
                control={control}
                render={({ field: { onChange, value } }) => {
                  const options = Object.entries(t.permissionLevels).map(([key, label]) => ({
                    id: key,
                    label
                  }))

                  return (
                    <Autocomplete
                      options={options}
                      getOptionLabel={option => option.label}
                      value={options.find(opt => opt.id === value) || null}
                      onChange={(_, newValue) => onChange(newValue?.id)}
                      renderInput={params => (
                        <TextField
                          {...params}
                          label={t.fields.permissionLevel}
                          error={!!errors.permissionLevel}
                          helperText={errors.permissionLevel?.message}
                        />
                      )}
                    />
                  )
                }}
              />

              {/* Position */}
              <Controller
                name='position'
                control={control}
                render={({ field: { onChange, value } }) => {
                  const options = Object.entries(t.positions).map(([key, label]) => ({
                    id: key,
                    label
                  }))

                  return (
                    <Autocomplete
                      options={options}
                      getOptionLabel={option => option.label}
                      value={options.find(opt => opt.id === value) || null}
                      onChange={(_, newValue) => onChange(newValue?.id)}
                      renderInput={params => (
                        <TextField
                          {...params}
                          label={t.fields.position}
                          error={!!errors.position}
                          helperText={errors.position?.message}
                        />
                      )}
                    />
                  )
                }}
              />

              {/* isPrimary */}
              <Controller
                name='isPrimary'
                control={control}
                render={({ field: { onChange, value } }) => {
                  const options = [
                    { id: true, label: t.statusRole.primary },
                    { id: false, label: t.statusRole.secondary }
                  ]

                  return (
                    <Autocomplete
                      options={options}
                      getOptionLabel={option => option.label}
                      value={options.find(opt => opt.id === value) || null}
                      onChange={(_, newValue) => onChange(newValue?.id ?? false)}
                      renderInput={params => (
                        <TextField
                          {...params}
                          label={t.fields.isPrimary}
                          error={!!errors.isPrimary}
                          helperText={errors.isPrimary?.message}
                        />
                      )}
                    />
                  )
                }}
              />

              {/* Actions */}
              <div className='flex gap-4 md:col-span-2 justify-end mt-4'>
                <Button variant='outlined' color='secondary' onClick={handleClose}>
                  {t.actions.cancel}
                </Button>

                <PermissionGate permission={PERMISSIONS.EXTERNAL.SEND}>
                  <Button variant='contained' type='submit' disabled={isSubmitting}>
                    {isSubmitting ? shared.Saving : mode === 'edit' ? t.actions.save : t.actions.register}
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
