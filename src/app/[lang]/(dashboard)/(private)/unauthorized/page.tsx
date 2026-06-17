'use client'

import { useState, useEffect } from 'react'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'

import Link from 'next/link'
import Logo from '@/components/layout/shared/Logo'

import type { Locale } from '@/configs/i18n'

interface UnauthorizedPageProps {
  params: Promise<{ lang: string }>
}

const UnauthorizedPage = ({ params }: UnauthorizedPageProps) => {
  const [lang, setLang] = useState<Locale>('en')
  const [dictionary, setDictionary] = useState<any>({})

  useEffect(() => {
    const initPage = async () => {
      const resolvedParams = await params
      const resolvedLang: Locale = ['en', 'ar'].includes(resolvedParams.lang) ? resolvedParams.lang as Locale : 'en'

      setLang(resolvedLang)

      try {
        const dict = await import(`@/data/dictionaries/${resolvedLang}.json`)
        setDictionary(dict.default)
      } catch (error) {
        console.error('Failed to load dictionary:', error)
        setDictionary({})
      }
    }

    initPage()
  }, [params])

  const t = dictionary?.unauthorized || {}

  return (
    <div className='flex items-center justify-center min-bs-[100dvh] bg-backgroundDefault p-6'>
      <Card className='max-w-md w-full shadow-lg'>
        <CardContent className='flex flex-col items-center gap-6 p-12 text-center'>
          <Box className='flex justify-center mb-4'>
            <Logo width={180} />
          </Box>

          <Box className='flex items-center justify-center w-20 h-20 rounded-full bg-warning/10'>
            <i className='ri-lock-line text-4xl text-warning' />
          </Box>

          <Typography variant='h4' className='font-semibold text-textPrimary'>
            {t.title || 'Access Restricted'}
          </Typography>

          <Typography variant='body1' className='text-textSecondary leading-relaxed'>
            {t.message || 'You need to be logged in to access this page.'}
          </Typography>

          <Divider className='w-full' />

          <Box className='bg-backgroundDefault rounded-lg p-4 w-full'>
            <Typography variant='body2' className='text-textSecondary mb-2'>
              {t.contact || 'Contact your system administrator to request access, or call the company at'}
            </Typography>
            <Box className='flex items-center justify-center gap-2'>
              <i className='ri-phone-line text-primary' />
              <Typography variant='h6' className='font-semibold text-primary' dir='ltr'>
                {t.phone || '+966 11 234 5678'}
              </Typography>
            </Box>
          </Box>

          <Box className='flex flex-col sm:flex-row gap-4 w-full max-w-xs'>
            <Button
              LinkComponent={Link}
              href={`/${lang}/login`}
              variant='contained'
              className='flex-1'
              startIcon={<i className='ri-login-box-line' />}
            >
              {t.login || 'Sign In'}
            </Button>

            <Button
              LinkComponent={Link}
              href={`/${lang}/dashboards/dashboard`}
              variant='outlined'
              className='flex-1'
              startIcon={<i className='ri-home-line' />}
            >
              {t.home || 'Home'}
            </Button>
          </Box>

          <Typography variant='caption' className='text-textSecondary'>
            {t.help || 'If you believe this is an error, please contact your administrator.'}
          </Typography>
        </CardContent>
      </Card>
    </div>
  )
}

export default UnauthorizedPage
