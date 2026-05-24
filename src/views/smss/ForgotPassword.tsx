'use client'

// React Imports
import { useState } from 'react'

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
import { signIn } from 'next-auth/react'
import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import { object, minLength, string, email, pipe, nonEmpty } from 'valibot'
import classnames from 'classnames'
import { toast } from 'react-toastify'
import type { SubmitHandler } from 'react-hook-form'
import type { InferInput } from 'valibot'

// Type Imports
import { CircularProgress } from '@mui/material'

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

type ErrorType = {
  message: string[]
}

type FormData = InferInput<ReturnType<typeof schema>>

const schema = (locale: any) =>
  object({
    email: pipe(
      string(),
      minLength(1, locale == 'ar' ? 'هذا الحقل مطلوب' : 'This field is required'),
      email(locale == 'ar' ? 'برجاء إدخال بريد إالكتروني صالح' : 'Please enter a valid email address')
    )
  })

const ForgetPassword = ({ mode }: { mode: Mode }) => {
  let dictionary = useDictionary()
  const locale = dictionary.lang

  let isDark = mode.toLowerCase() == 'dark' ? true : false

  // States
  const [errorState, setErrorState] = useState<ErrorType | null>(null)

  // Hooks
  const router = useRouter()
  const { settings } = useSettings()

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<FormData>({
    resolver: valibotResolver(schema(locale)),
    defaultValues: {
      email: ''
    }
  })

  const onSubmit: SubmitHandler<FormData> = async (data: FormData) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/Users/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email: data.email })
      })

      const result = await response.json()

      if (response.ok && result.success) {
        toast.success(result.message)

        router.push(`/${locale}/login`)
      } else {
        toast.error(result.message || 'An error occurred')
        setErrorState({ message: [result.message || 'An error occurred'] })
      }
    } catch (error) {
      toast.error('Failed to send reset link')
      console.error(error)
    }
  }

  return (
    <div className='flex bs-full min-bs-dvh max-bs-dvh overflow-hidden justify-center bg-[var(--c1-bg-color)]'>
      <div
        className={classnames(
          'flex bs-full items-center justify-center flex-1 bg-(--mui-palette-primary-lighterOpacity) min-bs-[100dvh] relative p-6 max-md:hidden max-is-[820px] md:is-[480px] md:!min-is-[unset] ',
          {
            'border-ie': settings.skin === 'bordered'
          }
        )}
      >
        <div className='flex items-center justify-center w-full h-full '>
          <Logo height={460} />
        </div>

        {/* <div className='absolute inset-0 p-4'>
          <div className='relative w-full h-full rounded-[24px] overflow-hidden'>
            <img src='/images/smss/imgs/login.png' alt='auth image' className='w-full h-full object-cover' />

            <div
              className={`absolute inset-0 ${
                isDark
                  ? 'bg-[linear-gradient(159deg,#0c062f_0%,#a3a6ff4d_40%,#0000_70%)]'
                  : 'bg-[linear-gradient(159deg,#1d4769bf_0%,rgba(163,214,255,0.3)_40%,transparent_70%)]'
              }`}
            ></div>

            <div className='absolute top-[5rem] left-10 right-10 text-white z-10'>
              <h2 className='text-[2.4rem] font-bold mb-2'>{dictionary['forgotPassword'].title}</h2>
              <p className='text-[1rem] opacity-90'>{dictionary['forgotPassword'].subtitle}</p>
            </div>
          </div>
        </div> */}
      </div>
      <div className='flex justify-center flex-1 bs-full !min-is-full p-6 md:!min-is-[unset] md:p-12 overflow-y-auto'>
        <div className='flex flex-col gap-5 is-full sm:is-auto md:is-full sm:max-is-[400px] md:max-is-[unset] my-auto'>
          <div className='min-md:hidden'>
            <Logo width={300} height={200} />
          </div>
          <div>
            <Typography variant='h4'>{dictionary['forgotPassword'].title} 🔒</Typography>
            <Typography className='mbs-1'>{dictionary['forgotPassword'].description}</Typography>
          </div>
          <form noValidate autoComplete='off' onSubmit={handleSubmit(onSubmit)} className='flex flex-col gap-5'>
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
                  autoFocus
                  type='email'
                  label={dictionary['forgotPassword'].email}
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

            <Button fullWidth variant='contained' disabled={isSubmitting} type='submit'>
              {isSubmitting && <CircularProgress size={20} color='inherit' />} {dictionary['forgotPassword'].email}
            </Button>
            <Typography className='flex justify-center items-center' color='primary.main'>
              <Link href={`/${locale}/login`} className='flex items-center'>
                <i className='ri-arrow-left-s-line' />
                <span>{dictionary['forgotPassword'].backToLogin}</span>
              </Link>
            </Typography>
          </form>
        </div>
      </div>
    </div>
  )
}

export default ForgetPassword
