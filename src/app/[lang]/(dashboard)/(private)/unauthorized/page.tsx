'use client'

// React Imports
import { useState, useEffect } from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'

// Component Imports
import Link from 'next/link'
import Logo from '@/components/layout/shared/Logo'

// Type Imports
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
      
      // Get dictionary
      try {
        const dict = await import(`@/data/dictionaries/${resolvedLang}.json`)
        setDictionary(dict.default)
      } catch (error) {
        console.error('Failed to load dictionary:', error)
        // Fallback to empty dictionary
        setDictionary({})
      }
    }

    initPage()
  }, [params])

  return (
    <div className='flex items-center justify-center min-bs-[100dvh] bg-backgroundDefault p-6'>
      <Card className='max-w-md w-full shadow-lg'>
        <CardContent className='flex flex-col items-center gap-6 p-12 text-center'>
          {/* Logo */}
          <Box className='flex justify-center mb-4'>
            <Logo width={180} />
          </Box>

          {/* Lock Icon */}
          <Box className='flex items-center justify-center w-20 h-20 rounded-full bg-warning/10'>
            <i className='ri-lock-line text-4xl text-warning' />
          </Box>

          {/* Title */}
          <Typography variant='h4' className='font-semibold text-textPrimary'>
            {dictionary?.unauthorized?.title || 'Access Restricted'}
          </Typography>

          {/* Description */}
          <Typography variant='body1' className='text-textSecondary leading-relaxed'>
            {dictionary?.unauthorized?.message || 
              'You need to be logged in to access this page. Please sign in to continue.'}
          </Typography>

          {/* Action Buttons */}
          <Box className='flex flex-col sm:flex-row gap-4 w-full max-w-xs'>
            <Button
              LinkComponent={Link}
              href={`/${lang}/login`}
              variant='contained'
              className='flex-1'
              startIcon={<i className='ri-login-box-line' />}
            >
              {dictionary?.unauthorized?.login || 'Sign In'}
            </Button>
            
            <Button
              LinkComponent={Link}
              href={`/${lang}/dashboards/dashboard`}
              variant='outlined'
              className='flex-1'
              startIcon={<i className='ri-home-line' />}
            >
              {dictionary?.unauthorized?.home || 'Home'}
            </Button>
          </Box>

          {/* Additional Info */}
          <Typography variant='caption' className='text-textSecondary'>
            {dictionary?.unauthorized?.help || 
              'If you believe this is an error, please contact your administrator.'}
          </Typography>
        </CardContent>
      </Card>
    </div>
  )
}

export default UnauthorizedPage
