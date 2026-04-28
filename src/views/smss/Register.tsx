'use client'

// React Imports
import { useEffect, useState } from 'react'

// Next Imports
import Link from 'next/link'
import { useParams, useRouter, useSearchParams } from 'next/navigation'

// MUI Imports

import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import Checkbox from '@mui/material/Checkbox'
import Button from '@mui/material/Button'
import FormControlLabel from '@mui/material/FormControlLabel'

// Third-party Imports
import classnames from 'classnames'

// Type Imports
import { Autocomplete, Chip, MenuItem } from '@mui/material'

import type { InferInput, InferOutput } from 'valibot'
import {
  object,
  string,
  pipe,
  minLength,
  nonEmpty,
  email,
  number,
  regex,
  optional,
  forward,
  check,
  array
} from 'valibot'

import { valibotResolver } from '@hookform/resolvers/valibot'

import type { SubmitHandler } from 'react-hook-form'
import { Controller, useForm } from 'react-hook-form'

import { signIn, useSession } from 'next-auth/react'

import { toast } from 'react-hot-toast'

import type { Mode } from '@core/types'
import type { Locale } from '@configs/i18n'

// Component Imports
import Logo from '@components/layout/shared/Logo'

// Hook Imports
import { useSettings } from '@core/hooks/useSettings'

// Util Imports
import { getLocalizedUrl } from '@/utils/i18n'
import { useDictionary } from '@/contexts/DictionaryContext'
import { getDepartments } from '@/services/departmentService'
import type { RegisterPayload } from '@/services/authServices'
import { registerUser } from '@/services/authServices'
import type { DepartmentType } from '@/types/smss/module1Types'
import { getRoles } from '@/services/rolesService'

/* export const schema = () =>
  object({
    fullName: pipe(string(), nonEmpty('Full name is required')),
    email: pipe(string(), minLength(1, 'This field is required'), email('Please enter a valid email address')),
    departmentId: pipe(string(), nonEmpty('Department is required')),
    password: pipe(
      string(),
      nonEmpty('This field is required'),
      minLength(6, 'Password must be at least 6 characters long')
    ),
    confirmPassword: pipe(string(), nonEmpty('Please confirm your password')),
    employeeId: optional(string())

     phone: pipe(
    string(),
    nonEmpty('Phone number is required'),
    regex(/^\d+$/, 'Phone number must contain only digits'),
    minLength(10, 'Phone number is too short')
  ),

  jobTitle: pipe(string(), nonEmpty('Job title is required')),

  role: pipe(string(), nonEmpty('Role is required')),
  companyName: pipe(string(), nonEmpty('Company name is required')) 
  }) */
const passwordRegex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*[!@#$%^&*])(?=.*\d)[^\s]+$/

export const RegisterSchema = (t: any) =>
  pipe(
    object({
      fullName: pipe(string(), nonEmpty(t.fullNameRequired)),
      fullNameAr: pipe(string(), nonEmpty(t.fullNameRequired)),
      gender: pipe(string(), nonEmpty(t.fullNameRequired)),
      email: pipe(string(), nonEmpty(t.fieldRequired), email(t.invalidEmail)),
      departmentId: pipe(string(), nonEmpty(t.departmentRequired)),
      roles: pipe(array(pipe(string(), nonEmpty())), minLength(1, t.roleRequired)),
      password: pipe(
        string(),
        nonEmpty(t.fieldRequired),
        minLength(6, t.passwordMin),
        regex(passwordRegex, t.passwordWeak)
      ),
      confirmPassword: pipe(string(), nonEmpty(t.confirmPasswordRequired)),
      employeeId: optional(string())
    }),
    forward(
      check(input => input.password === input.confirmPassword, t.passwordsDontMatch),
      ['confirmPassword']
    )
  )
type FormData = InferInput<ReturnType<typeof RegisterSchema>>

type ErrorType = {
  message: string[]
}

const Register = ({ mode }: { mode: Mode }) => {
  let dictionary = useDictionary()
  const schema = RegisterSchema(dictionary['register'].validation)

  type FormValues = InferOutput<typeof schema>
  const router = useRouter()

  let isDark = mode.toLowerCase() == 'dark' ? true : false
  const [errorState, setErrorState] = useState<ErrorType | null>(null)

  const { control, handleSubmit } = useForm({
    resolver: valibotResolver(schema),
    defaultValues: {
      fullName: '',
      fullNameAr: '',
      gender: '0',
      email: '',
      departmentId: '',
      password: '',
      confirmPassword: '',
      roles: []

      /* phone: '',
      jobTitle: '',
      role: '',
      companyName: '', */
    }
  })

  const [departments, setDepartments] = useState<DepartmentType[]>([])
  const [roles, setRoles] = useState<any[]>([])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [departmentsData, rolesData] = await Promise.all([getDepartments(), getRoles()])

        setDepartments(departmentsData)
        setRoles(rolesData)
      } catch (err) {
        console.error('Error fetching data:', err)
      }
    }

    fetchData()
  }, [])

  // States
  const [isPasswordShown, setIsPasswordShown] = useState(false)

  // Hooks
  const { lang: locale } = useParams()

  const { settings } = useSettings()

  const handleClickShowPassword = () => setIsPasswordShown(show => !show)

  const searchParams = useSearchParams()

  const onSubmit: SubmitHandler<FormData> = async (values: FormData) => {
    let t = dictionary['register'].validation

    const rolesNames = values.roles.map((roleId: string) => {
      const role = roles.find(r => r.id === roleId)

      return role?.name
    })

    try {
      const payload: RegisterPayload = {
        email: values.email,
        password: values.password,
        fullName: values.fullName,
        departmentId: values.departmentId,
        employeeId: values.employeeId || null,
        fullNameAr: values.fullNameAr,
        gender: values.gender,
        roles: rolesNames
      }

      await registerUser(payload)

      /* const res = await signIn('credentials', {
        email: values.email,
        password: values.password,
        redirect: false
      })

      if (res?.error) {
        toast.error(t.loginError)

        return
      } */

      const redirectURL = searchParams.get('redirectTo') ?? '/dashboards/dashboard'

      router.replace(getLocalizedUrl(redirectURL, locale as Locale))

      toast.success(t.registrationSuccess)
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Registration failed'

      console.error('Registration Error:', errorMessage)
      toast.error(errorMessage)
    }
  }

  return (
    <div className='flex bs-full justify-center bg-[var(--c1-bg-color)]'>
      <div
        className={classnames(
          'flex bs-full items-center justify-center flex-1 min-bs-[100dvh] relative p-6 max-md:hidden max-is-[820px] md:is-[480px] md:!min-is-[unset] ',
          {
            'border-ie': settings.skin === 'bordered'
          }
        )}
      >
        <div className='absolute inset-0 p-4'>
          <div className='relative w-full h-full rounded-[24px] overflow-hidden'>
            {/* الصورة */}
            <img src='/images/smss/imgs/login.png' alt='auth image' className='w-full h-full object-cover' />

            {/* gradient overlay */}
            <div
              className={`absolute inset-0 ${
                isDark
                  ? 'bg-[linear-gradient(159deg,#0c062f_0%,#a3a6ff4d_40%,#0000_70%)]'
                  : 'bg-[linear-gradient(159deg,#1d4769bf_0%,rgba(163,214,255,0.3)_40%,transparent_70%)]'
              }`}
            ></div>

            {/* النص فوق الصورة */}
            <div className='absolute top-[5rem] left-10 right-10 text-white z-10'>
              <p className='text-[1.4rem] opacity-90'>{dictionary['register'].title}</p>
            </div>
          </div>
        </div>
      </div>
      <div className='flex justify-center flex-1 items-center bs-full  !min-is-full p-6 md:!min-is-[unset] md:p-12 '>
        <div className='flex flex-col gap-5 is-full sm:is-auto md:is-full sm:max-is-[400px] md:max-is-[unset]'>
          <Link
            href={getLocalizedUrl('/', locale as Locale)}
            className=' block-start-5 sm:block-start-[38px] inline-start-6 sm:inline-start-[38px]'
          >
            <Logo width={260} />
          </Link>
          <div>
            <Typography variant='h4'> {dictionary['register'].startWithUs} 🚀</Typography>
            <Typography className='mbe-1'>{dictionary['register'].subtitle}</Typography>
          </div>
          <form noValidate autoComplete='off' onSubmit={handleSubmit(onSubmit)} className='flex flex-col gap-5'>
            <Controller
              name='fullName'
              control={control}
              render={({ field, fieldState }) => (
                <TextField
                  sx={{
                    '& .MuiFilledInput-root': {
                      backgroundColor: 'rgb(var(--mui-palette-primary-mainChannel) / 0.04)'
                    }
                  }}
                  {...field}
                  fullWidth
                  autoFocus
                  label={dictionary['register'].fullName}
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                />
              )}
            />
            <Controller
              name='fullNameAr'
              control={control}
              render={({ field, fieldState }) => (
                <TextField
                  sx={{
                    '& .MuiFilledInput-root': {
                      backgroundColor: 'rgb(var(--mui-palette-primary-mainChannel) / 0.04)'
                    }
                  }}
                  {...field}
                  fullWidth
                  autoFocus
                  label={dictionary['register'].fullNameAr}
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                />
              )}
            />
            <Controller
              name='gender'
              control={control}
              render={({ field, fieldState }) => (
                <TextField
                  sx={{
                    '& .MuiFilledInput-root': {
                      backgroundColor: 'rgb(var(--mui-palette-primary-mainChannel) / 0.04)'
                    }
                  }}
                  {...field}
                  fullWidth
                  select
                  label={dictionary['register'].gender}
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                >
                  <MenuItem value='0'>{dictionary['register'].genderType.male}</MenuItem>
                  <MenuItem value='1'>{dictionary['register'].genderType.female}</MenuItem>
                </TextField>
              )}
            />
            <Controller
              name='email'
              control={control}
              render={({ field, fieldState }) => (
                <TextField
                  sx={{
                    '& .MuiFilledInput-root': {
                      backgroundColor: 'rgb(var(--mui-palette-primary-mainChannel) / 0.04)'
                    }
                  }}
                  {...field}
                  fullWidth
                  label={dictionary['register'].workEmail}
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                />
              )}
            />
            <Controller
              name='departmentId'
              control={control}
              render={({ field: { onChange, value, ...field }, fieldState }) => {
                const selectedDepartment = departments.find((dep: DepartmentType) => dep.id === value) || null

                return (
                  <Autocomplete
                    {...field}
                    options={departments}
                    getOptionLabel={option => (locale === 'ar' ? option.nameAr || '' : option.name || '')}
                    isOptionEqualToValue={(option, val) => option.id === val.id}
                    value={selectedDepartment}
                    onChange={(_, newValue) => {
                      onChange(newValue ? newValue.id : '')
                    }}
                    renderInput={params => (
                      <TextField
                        {...params}
                        fullWidth
                        label={dictionary['register'].department}
                        placeholder={locale === 'ar' ? 'اختر القسم' : 'Select department'}
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                        sx={{
                          '& .MuiFilledInput-root': {
                            backgroundColor: 'rgb(var(--mui-palette-primary-mainChannel) / 0.04)'
                          }
                        }}
                      />
                    )}
                  />
                )
              }}
            />
            <Controller
              name='roles'
              control={control}
              render={({ field: { onChange, value }, fieldState }) => {
                const roleOptions = roles.map(role => ({
                  id: role.id,
                  label: role.name
                }))

                const selectedValues = roleOptions.filter(opt => (value as string[])?.includes(opt.id))

                return (
                  <Autocomplete
                    multiple
                    className='md:col-span-2'
                    options={roleOptions}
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
                        label={dictionary['register'].role}
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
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
            <Controller
              name='password'
              control={control}
              render={({ field, fieldState }) => (
                <TextField
                  sx={{
                    '& .MuiFilledInput-root': {
                      backgroundColor: 'rgb(var(--mui-palette-primary-mainChannel) / 0.04)'
                    }
                  }}
                  {...field}
                  fullWidth
                  label={dictionary['register'].password}
                  type={isPasswordShown ? 'text' : 'password'}
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position='end'>
                          <IconButton
                            size='small'
                            edge='end'
                            onClick={handleClickShowPassword}
                            onMouseDown={e => e.preventDefault()}
                          >
                            <i className={isPasswordShown ? 'ri-eye-off-line' : 'ri-eye-line'} />
                          </IconButton>
                        </InputAdornment>
                      )
                    }
                  }}
                />
              )}
            />

            <Controller
              name='confirmPassword'
              control={control}
              render={({ field, fieldState }) => (
                <TextField
                  sx={{
                    '& .MuiFilledInput-root': {
                      backgroundColor: 'rgb(var(--mui-palette-primary-mainChannel) / 0.04)'
                    }
                  }}
                  {...field}
                  fullWidth
                  label={dictionary['register'].confirmPassword}
                  type={isPasswordShown ? 'text' : 'password'}
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                />
              )}
            />

            <FormControlLabel
              control={<Checkbox />}
              label={
                <>
                  <span>{dictionary['register'].agreeTo} </span>
                  <Link className='text-primary' href='/'>
                    {dictionary['register'].privacyPolicy}
                  </Link>
                </>
              }
            />

            <Button fullWidth variant='contained' type='submit'>
              {dictionary['register'].createAccount}
            </Button>
            <div className='flex justify-center items-center flex-wrap gap-2'>
              <Typography>{dictionary['register'].alreadyHaveAccount}</Typography>
              <Typography component={Link} href={`/${locale}/login`} color='primary.main'>
                {dictionary['register'].signInInstead}
              </Typography>
            </div>
            <div className='flex justify-center items-center flex-wrap gap-2'>
              <Typography component={Link} href={`/${locale}/login`} color='primary.main'>
                {dictionary['shared'].mainPage}
              </Typography>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Register
