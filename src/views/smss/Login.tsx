'use client'

// React Imports
import { useState, useEffect } from 'react'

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
import { getSession, signIn } from 'next-auth/react'
import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import { object, minLength, string, email, pipe, nonEmpty } from 'valibot'
import classnames from 'classnames'
import type { SubmitHandler } from 'react-hook-form'
import type { InferInput } from 'valibot'

// Type Imports
import { CircularProgress } from '@mui/material'

import { toast } from 'react-toastify'

import type { Mode } from '@core/types'
import type { Locale } from '@configs/i18n'

// Component Imports
import Logo from '@components/layout/shared/Logo'

// Config Imports
import themeConfig from '@configs/themeConfig'

// Hook Imports

import { useSettings } from '@core/hooks/useSettings'

// Util Imports
import { getLocalizedUrl } from '@/utils/i18n'
import { useDictionary } from '@/contexts/DictionaryContext'
import { useAppDispatch } from '@/libs/redux/hooks'
import { setUser } from '@/redux-store/slices/userSlice'

type ErrorType = {
  message: string[]
}

type FormData = InferInput<typeof schema>

const schema = object({
  email: pipe(string(), minLength(1, 'This field is required'), email('Please enter a valid email address')),
  password: pipe(
    string(),
    nonEmpty('This field is required'),
    minLength(5, 'Password must be at least 5 characters long')
  )
})

const Login = ({ mode }: { mode: Mode }) => {
  let dictionary = useDictionary()

  let isDark = mode.toLowerCase() == 'dark' ? true : false

  // States
  const [isPasswordShown, setIsPasswordShown] = useState(false)
  const [errorState, setErrorState] = useState<ErrorType | null>(null)
  const [isMounted, setIsMounted] = useState(false)

  // Hooks
  const router = useRouter()
  const searchParams = useSearchParams()
  const { lang: locale } = useParams()
  const { settings } = useSettings()
  const dispatch = useAppDispatch()

  // Effects
  useEffect(() => {
    setIsMounted(true)
  }, [])

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<FormData>({
    resolver: valibotResolver(schema),
    defaultValues: {
      email: 'admin@ehss.com',
      password: 'Admin@123456'

      /* email: 'admin@materio.com',
      password: 'admin' */
    }
  })

  const handleClickShowPassword = () => setIsPasswordShown(show => !show)

  const onSubmit: SubmitHandler<FormData> = async (data: FormData) => {
    const res = await signIn('credentials', {
      email: data.email,
      password: data.password,
      redirect: false
    })

    if (res && res.ok && res.error === null) {
      const session = await getSession()

      if (session) {
        dispatch(setUser(session))
      }

      // Debug logging
      const redirectTo = searchParams.get('redirectTo')
      const localeValue = locale as string

      console.log({
        locale: localeValue,
        redirectTo,
        localeType: typeof localeValue,
        redirectToType: typeof redirectTo
      })

      // Defensive redirect logic
      let redirectURL: string

      if (redirectTo && redirectTo.startsWith(`/${localeValue}/`) && redirectTo.length > `/${localeValue}/`.length) {
        // Normalize legacy dashboard callbackUrl to landing
        if (redirectTo === `/${localeValue}/dashboards/dashboard`) {
          redirectURL = `/${localeValue}/dashboards/landing`
        } else {
          redirectURL = redirectTo
        }
      } else if (localeValue && (localeValue === 'en' || localeValue === 'ar')) {
        // Fallback to landing page with validated locale
        redirectURL = `/${localeValue}/dashboards/landing`
      } else {
        // Ultimate fallback to English landing page
        redirectURL = '/en/dashboards/landing'
      }

      console.log('Final redirect URL:', redirectURL)
      router.replace(redirectURL)
    } else {
      if (res?.error) {
        const error = JSON.parse(res.error)

        console.log(res.error)
        toast.error(dictionary.shared.messages.error)
        setErrorState(error)
      }
    }
  }

  // Avoid hydration mismatch by not rendering the form until mounted
  if (!isMounted) {
    return null
  }

  return (
    <div className='flex bs-full min-bs-dvh max-bs-dvh overflow-hidden justify-center bg-(--c1-bg-color)'>
      <div
        className={classnames(
          'flex bs-full items-center justify-center flex-1 min-bs-dvh relative p-6 max-md:hidden max-is-[820px] md:is-[480px] md:min-is-[unset]! ',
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
            <div className='absolute top-20 left-10 right-10 text-white z-10'>
              <h2 className='text-[2.4rem] font-bold mb-2'>{dictionary['login'].welcomeBack}</h2>
              <p className='text-[1rem] opacity-90'>{dictionary['login'].title}</p>
            </div>
          </div>
        </div>
      </div>
      <div className='flex justify-center flex-1 bs-full min-is-full! p-2 md:min-is-[unset]! md:p-4 overflow-y-auto'>
        <div className='flex flex-col gap-3 is-full sm:is-auto md:is-full sm:max-is-[400px] md:max-is-[unset] my-auto'>
          <div>
            <Logo width={300} height={180} />
          </div>
          <div>
            <Typography variant='h4'>
              {locale == 'en'
                ? `Welcome to ${themeConfig.templateName}!👋🏻`
                : locale == 'er'
                  ? `مرحبا في ${themeConfig.templateName}!👋🏻`
                  : ''}
            </Typography>
            <Typography>{dictionary['login'].subtitle}</Typography>
          </div>

          <form
            noValidate
            action={() => {}}
            autoComplete='off'
            onSubmit={handleSubmit(onSubmit)}
            className='flex flex-col gap-5'
          >
            <Controller
              name='email'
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
                  id='login-email'
                  autoFocus
                  type='email'
                  label={dictionary['login'].email}
                  onChange={e => {
                    field.onChange(e.target.value)
                    errorState !== null && setErrorState(null)
                  }}
                  {...((errors.email || errorState !== null) && {
                    error: true,
                    helperText: errors?.email?.message || errorState?.message[0]
                  })}
                />
              )}
            />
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
                  label={dictionary['login'].password}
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
            <div className='flex justify-between items-center flex-wrap gap-x-3 gap-y-1'>
              <FormControlLabel control={<Checkbox defaultChecked />} label={dictionary['login'].rememberMe} />
              <Typography
                className='text-end'
                color='primary.main'
                component={Link}
                href={`/${locale}/forgot-password`}
              >
                {dictionary['login'].forgotPassword}
              </Typography>
            </div>
            <Button fullWidth variant='contained' type='submit' disabled={isSubmitting}>
              {isSubmitting && <CircularProgress size={24} color='inherit' />} {dictionary['login'].loginButton}
            </Button>
            <div className='flex justify-center items-center flex-wrap gap-2'>
              <Typography>{dictionary['login'].joinOurSystem}</Typography>
              <Typography component={Link} href={`/${locale}/register`} color='primary.main'>
                {dictionary['login'].createAccount}
              </Typography>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Login
