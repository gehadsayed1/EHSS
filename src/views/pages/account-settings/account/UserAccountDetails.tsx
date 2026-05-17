'use client'

import { useState, useEffect } from 'react'

// MUI Imports
import { useParams } from 'next/navigation'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Autocomplete from '@mui/material/Autocomplete'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'

// Form & Validation
import { useForm, Controller } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'

import { Box, CircularProgress, Grid } from '@mui/material'

import { useSelector } from 'react-redux'

import { toast } from 'react-toastify'

import { getDepartments } from '@/services/departmentService'
import { getSites } from '@/services/sitesService'
import { useDictionary } from '@/contexts/DictionaryContext'
import { getUserWithId, updateUser } from '@/services/userService'
import { selectCurrentUser } from '@/redux-store/slices/userSlice'
import { getRoles } from '@/services/rolesService'
import { employeesService } from '@/services/(companyDataModule)/EmployeeService'

/** 1. Valibot Schema **/
const createSchema = (t: any) =>
  v.object({
    id: v.string(),
    fullName: v.pipe(v.string(), v.minLength(1, t.required)),
    email: v.pipe(v.string(), v.minLength(1, t.required)),
    fullNameAr: v.pipe(v.string(), v.minLength(1, t.required)),
    departmentId: v.pipe(v.string(), v.minLength(1, t.required)),
    siteId: v.pipe(v.string(), v.minLength(1, t.required)),
    jobTitle: v.pipe(v.string(), v.minLength(1, t.required)),
    jobTitleAr: v.pipe(v.string(), v.minLength(1, t.required)),
    employeeId: v.pipe(v.string(), v.minLength(1, t.required)),
    gender: v.string(),
    phoneNumber: v.pipe(v.string(), v.minLength(1, t.required)),
    phoneNumber2: v.union([v.literal(''), v.pipe(v.string(), v.minLength(1, t.required))]),
    isActive: v.boolean(),
    roles: v.array(v.string()),
    preferredLanguage: v.nullish(v.string())
  })

/** 2. Inferred Type **/
type UserFormData = v.InferOutput<ReturnType<typeof createSchema>>

type Props = {
  options: {
    departments: any
    sites: any
    roles: any
    employeesIds: any
  }
  userData: any
}

const UserAccountDetails = ({ options, userData }: Props) => {
  const dictionary = useDictionary()
  const t = dictionary.userSettings

  let preferredLanguage: any = [
    {
      value: 'ar',
      label: 'عربي'
    },
    {
      value: 'en',
      label: 'English'
    }
  ]
  const params = useParams()
  const { lang: locale } = params

  const user = useSelector(selectCurrentUser)

  const [loading, setLoading] = useState(options ? false : true)

  // 3. React Hook Form Setup
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<UserFormData>({
    resolver: valibotResolver(createSchema(t)),
    defaultValues: {
      id: '',
      email: '',
      fullName: '',
      fullNameAr: '',
      departmentId: '',
      siteId: '',
      jobTitle: '',
      jobTitleAr: '',
      employeeId: '',
      gender: '0',
      phoneNumber: '',
      phoneNumber2: '',
      isActive: true,
      roles: [],
      preferredLanguage: ''
    }
  })

  // 4. Fetch Logic inside the component
  useEffect(() => {
    if (userData) {
      reset(userData)
    }

    console.log(userData)
  }, [reset, userData])

  const onSubmit = async (data: UserFormData) => {
    try {
      console.log('Final Payload to Server:', data)

      const response = await updateUser(user.id, data)

      toast.success(dictionary.shared.messages.success)
      console.log('Update Success:', response)
    } catch (error: any) {
      console.error('Update Failed:', error)
      toast.error(dictionary.shared.messages.error + (error.response?.data?.message || error.message))
    }
  }

  if (loading)
    return (
      <>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              border: '3px solid',
              borderColor: 'primary.main',
              borderTopColor: 'transparent',
              animation: 'spin 0.8s linear infinite',
              '@keyframes spin': { to: { transform: 'rotate(360deg)' } }
            }}
          />
          <Typography variant='body2' color='text.secondary'>
            {dictionary['shared'].Loading}
          </Typography>
        </Box>
      </>
    )

  return (
    <Card>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='email'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    disabled
                    label={t.email}
                    error={!!errors.email}
                    helperText={errors.email?.message}
                  />
                )}
              />
            </Grid>
            {/* Full Name En */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='fullName'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={t.fullNameEn}
                    error={!!errors.fullName}
                    helperText={errors.fullName?.message}
                  />
                )}
              />
            </Grid>

            {/* Full Name Ar */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='fullNameAr'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={t.fullNameAr}
                    error={!!errors.fullNameAr}
                    helperText={errors.fullNameAr?.message}
                  />
                )}
              />
            </Grid>

            {/* Phone Number */}

            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='phoneNumber'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    type='number'
                    label={t.phoneNumber}
                    error={!!errors.phoneNumber}
                    helperText={errors.phoneNumber?.message}
                    sx={{
                      '& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button': {
                        WebkitAppearance: 'none',
                        margin: 0
                      },

                      '& input[type=number]': {
                        MozAppearance: 'textfield'
                      }
                    }}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='phoneNumber2'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    type='number'
                    label={t.phoneNumber2}
                    error={!!errors.phoneNumber2}
                    helperText={errors.phoneNumber2?.message}
                    sx={{
                      '& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button': {
                        WebkitAppearance: 'none',
                        margin: 0
                      },

                      '& input[type=number]': {
                        MozAppearance: 'textfield'
                      }
                    }}
                  />
                )}
              />
            </Grid>

            {/* Employee ID */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='employeeId'
                control={control}
                render={({ field: { onChange, value } }) => (
                  <Autocomplete
                    options={options.employeesIds}
                    getOptionLabel={opt =>
                      locale === 'ar'
                        ? opt.fullNameAr + ' - ' + opt.employeeNumber || ''
                        : opt.fullName + ' - ' + opt.employeeNumber || ''
                    }
                    getOptionKey={opt => opt.id}
                    isOptionEqualToValue={(opt, val) => opt.id === val}
                    value={options.employeesIds.find((opt: any) => opt.id === value) || null}
                    onChange={(_, newVal) => onChange(newVal ? newVal.id : '')}
                    renderInput={params => (
                      <TextField
                        {...params}
                        label={t.employeeId}
                        error={!!errors.employeeId}
                        helperText={errors.employeeId?.message}
                      />
                    )}
                  />
                )}
              />
            </Grid>

            {/* Department (Autocomplete) */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='departmentId'
                control={control}
                render={({ field: { onChange, value } }) => (
                  <Autocomplete
                    options={options.departments}
                    getOptionLabel={opt => (locale === 'ar' ? opt.nameAr || '' : opt.name || '')}
                    isOptionEqualToValue={(opt, val) => opt.id === val}
                    value={options.departments.find((opt: any) => opt.id === value) || null}
                    onChange={(_, newVal) => onChange(newVal ? newVal.id : '')}
                    renderInput={params => (
                      <TextField
                        {...params}
                        label={t.department}
                        error={!!errors.departmentId}
                        helperText={errors.departmentId?.message}
                      />
                    )}
                  />
                )}
              />
            </Grid>

            {/* Site (Autocomplete) */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='siteId'
                control={control}
                render={({ field: { onChange, value } }) => (
                  <Autocomplete
                    options={options.sites}
                    getOptionLabel={opt => (locale === 'ar' ? opt.nameAr || '' : opt.name || '')}
                    isOptionEqualToValue={(opt, val) => opt.id === val}
                    value={options.sites.find((opt: any) => opt.id === value) || null}
                    onChange={(_, newVal) => onChange(newVal ? newVal.id : '')}
                    renderInput={params => (
                      <TextField
                        {...params}
                        label={t.site}
                        error={!!errors.siteId}
                        helperText={errors.siteId?.message}
                      />
                    )}
                  />
                )}
              />
            </Grid>

            {/* Job Title En */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='jobTitle'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={t.jobTitleEn}
                    error={!!errors.jobTitle}
                    helperText={errors.jobTitle?.message}
                  />
                )}
              />
            </Grid>

            {/* Job Title Ar */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='jobTitleAr'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={t.jobTitleAr}
                    error={!!errors.jobTitleAr}
                    helperText={errors.jobTitleAr?.message}
                  />
                )}
              />
            </Grid>

            {/* Gender */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='gender'
                control={control}
                render={({ field }) => (
                  <TextField {...field} select fullWidth label={t.gender}>
                    <MenuItem value={'0'}>{t.male}</MenuItem>
                    <MenuItem value={'1'}>{t.female}</MenuItem>
                  </TextField>
                )}
              />
            </Grid>

            {/* Roles (Read Only) */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='roles'
                control={control}
                render={({ field, fieldState }) => (
                  <Autocomplete
                    fullWidth
                    disabled
                    multiple
                    options={options.roles || []}
                    getOptionLabel={option => (typeof option === 'string' ? option : option.name || '')}
                    value={options.roles.filter((r: any) => field.value?.includes(r.name)) || []}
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

            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='preferredLanguage'
                control={control}
                render={({ field, fieldState }) => (
                  <Autocomplete
                    fullWidth
                    options={preferredLanguage || []}
                    getOptionLabel={option => (typeof option === 'string' ? option : option.label || option.name || '')}
                    value={preferredLanguage?.find((lang: any) => lang.value === field.value) || null}
                    onChange={(_, newValue) => {
                      field.onChange(newValue ? newValue.value : '')
                    }}
                    renderOption={(props, option: any) => (
                      <li {...props} key={option.value || option.id}>
                        {option.label || option.name}
                      </li>
                    )}
                    renderInput={params => (
                      <TextField
                        {...params}
                        label={t.preferredLanguage || 'Preferred Language'}
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                      />
                    )}
                  />
                )}
              />
            </Grid>
            {/* Actions */}
            <Grid size={{ xs: 12 }} className='flex gap-4'>
              <Button variant='contained' type='submit' disabled={isSubmitting} sx={{ minWidth: 120 }}>
                {isSubmitting ? <CircularProgress size={24} color='inherit' /> : t.saveChanges}
              </Button>
              <Button variant='outlined' color='secondary' onClick={() => reset()}>
                {t.reset}
              </Button>
            </Grid>
          </Grid>
        </form>
      </CardContent>
    </Card>
  )
}

export default UserAccountDetails
