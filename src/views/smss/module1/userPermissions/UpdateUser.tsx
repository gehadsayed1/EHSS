import React, { useEffect } from 'react'

// MUI Components
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import Autocomplete from '@mui/material/Autocomplete'
import CircularProgress from '@mui/material/CircularProgress'

// React Hook Form & Valibot
import { useForm, Controller } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import { toast } from 'react-toastify'

import { createAdminUpdateUserSchema, createUserSchema } from '@/types/smss/companyDataModule/usersTypes'
import { useDictionary } from '@/contexts/DictionaryContext'
import { updateUser } from '@/services/userService'

interface UpdateUserDialogProps {
  open: boolean
  setOpen: (open: boolean) => boolean
  userData: any
  options: {
    employeesIds: any[]
    sites: any[]
    roles: any[]
    departments: any[]
  }
  refetch: () => void
}

export const UpdateUser = ({ open, userData, options, setOpen, refetch }: UpdateUserDialogProps) => {
  let handleClose = () => setOpen(false)
  const dictionary = useDictionary()
  const t = dictionary.userSettings
  const locale = dictionary.lang

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<any>({
    resolver: valibotResolver(createAdminUpdateUserSchema(t)),
    defaultValues: {
      id: '',
      employeeId: '',
      siteId: '',
      roles: []
    }
  })

  useEffect(() => {
    if (userData && open) {
      const sanitized = Object.keys(userData).reduce((acc: any, key) => {
        acc[key] = userData[key] === null ? '' : userData[key]

        return acc
      }, {})

      reset(sanitized)
    }
  }, [userData, reset, open])

  const onSubmit = async (data: any) => {
    try {
      await updateUser(userData.id, { ...userData, ...data })

      toast.success(dictionary.shared.messages.success)
      refetch()
      handleClose()
    } catch (error: any) {
      console.error('Update Failed:', error)
      toast.error(dictionary.shared.messages.error + (error.response?.data?.message || error.message))
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth='md'>
      <IconButton
        aria-label='close'
        onClick={handleClose}
        sx={{ position: 'absolute', right: 8, top: 8, color: 'text.secondary' }}
      >
        <i className='ri-close-line' />
      </IconButton>

      <DialogTitle variant='h5' className='font-medium' sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        <div>
          {t.updateUserTitle || 'Update User Account'}:{' '}
          <span style={{ fontWeight: 'bold' }}>
            {locale === 'ar' ? userData?.fullNameAr || userData?.fullName : userData?.fullName}
          </span>
        </div>

        {userData?.email && (
          <span style={{ fontSize: '0.85rem', color: 'gray', fontWeight: 'normal' }}>{userData.email}</span>
        )}
      </DialogTitle>

      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent dividers>
          <Grid container spacing={5} className='mt-1'>
            <Grid size={{ xs: 12 }}>
              <Controller
                name='employeeId'
                control={control}
                render={({ field: { onChange, value }, fieldState }) => (
                  <Autocomplete
                    options={options.employeesIds || []}
                    getOptionLabel={opt =>
                      locale === 'ar'
                        ? `${opt.fullNameAr || ''} - ${opt.employeeNumber || ''}`
                        : `${opt.fullName || ''} - ${opt.employeeNumber || ''}`
                    }
                    isOptionEqualToValue={(opt, val) => String(opt.id) === String(val)}
                    value={options.employeesIds.find((opt: any) => String(opt.id) === String(value)) || null}
                    onChange={(_, newVal) => onChange(newVal ? newVal.id : '')}
                    renderInput={params => (
                      <TextField
                        {...params}
                        label={t.employeeId}
                        error={!!errors.employeeId}
                        helperText={fieldState.error?.message}
                      />
                    )}
                  />
                )}
              />
            </Grid>

            {/* 2. حقل الموقع (Site) */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='siteId'
                control={control}
                render={({ field: { onChange, value }, fieldState }) => (
                  <Autocomplete
                    options={options.sites || []}
                    getOptionLabel={opt => (locale === 'ar' ? opt.nameAr || '' : opt.name || '')}
                    isOptionEqualToValue={(opt, val) => String(opt.id) === String(val)}
                    value={options.sites.find((opt: any) => String(opt.id) === String(value)) || null}
                    onChange={(_, newVal) => onChange(newVal ? newVal.id : '')}
                    renderInput={params => (
                      <TextField
                        {...params}
                        label={t.site}
                        error={!!errors.siteId}
                        helperText={fieldState.error?.message}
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
                render={({ field: { onChange, value }, fieldState }) => (
                  <Autocomplete
                    options={options.departments}
                    getOptionLabel={opt => (locale === 'ar' ? opt.nameAr || '' : opt.name || '')}
                    isOptionEqualToValue={(opt, val) => String(opt.id) === String(val)}
                    value={options.departments.find((opt: any) => String(opt.id) === String(value)) || null}
                    onChange={(_, newVal) => onChange(newVal ? newVal.id : '')}
                    renderInput={params => (
                      <TextField
                        {...params}
                        label={t.department}
                        error={!!errors.departmentId}
                        helperText={fieldState.error?.message}
                      />
                    )}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Controller
                name='roles'
                control={control}
                render={({ field, fieldState }) => (
                  <Autocomplete
                    fullWidth
                    multiple
                    options={options.roles || []}
                    getOptionLabel={option => (typeof option === 'string' ? option : option.name || '')}
                    value={options.roles.filter((r: any) => field.value?.includes(r.name)) || []}
                    onChange={(_, newValue) => {
                      const roleNames = newValue.map((r: any) => (typeof r === 'string' ? r : r.name))

                      field.onChange(roleNames)
                    }}
                    renderOption={(props, option: any) => (
                      <li {...props} key={option.id || option.name}>
                        {option.name}
                      </li>
                    )}
                    renderInput={params => (
                      <TextField
                        {...params}
                        label={t.roles}
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                      />
                    )}
                  />
                )}
              />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions className='p-4 gap-2'>
          <Button variant='outlined' color='secondary' onClick={handleClose} disabled={isSubmitting}>
            {t.cancel || 'Cancel'}
          </Button>
          <Button variant='contained' type='submit' disabled={isSubmitting} sx={{ minWidth: 120 }}>
            {isSubmitting ? <CircularProgress size={24} color='inherit' /> : t.saveChanges}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
