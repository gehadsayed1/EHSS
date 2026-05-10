// Next Imports
import { headers } from 'next/headers'
import { Plus_Jakarta_Sans, IBM_Plex_Sans_Arabic } from 'next/font/google'

// MUI Imports
import InitColorSchemeScript from '@mui/material/InitColorSchemeScript'

// Third-party Imports
import 'react-perfect-scrollbar/dist/css/styles.css'

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-plus-jakarta-sans',
  preload: false
})

const ibmPlexSansArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-ibm-plex-sans-arabic',
  preload: false
})

// Type Imports
import { Toaster } from 'react-hot-toast'

import { getServerSession } from 'next-auth'

import type { ChildrenType } from '@core/types'
import type { Locale } from '@configs/i18n'

// Component Imports

// HOC Imports
import TranslationWrapper from '@/hocs/TranslationWrapper'

// Config Imports
import { i18n } from '@configs/i18n'

// Util Imports
import { getSystemMode } from '@core/utils/serverHelpers'

// Style Imports
import '@/app/globals.css'

// Generated Icon CSS Imports
import '@assets/iconify-icons/generated-icons.css'

export const metadataa = {
  title: 'Materio - Material Design Next.js Admin Template',
  description:
    'Materio - Material Design Next.js Admin Dashboard Template - is the most developer friendly & highly customizable Admin Dashboard Template based on MUI v5.'
}

export const metadata = {
  title: 'SSMS',
  description: 'SSMS Project'
}

const RootLayout = async (props: ChildrenType & { params: Promise<{ lang: string }> }) => {
  const params = await props.params

  const { children } = props

  // Type guard to ensure lang is a valid Locale
  const lang: Locale = i18n.locales.includes(params.lang as Locale) ? (params.lang as Locale) : i18n.defaultLocale

  // Vars
  const headersList = await headers()
  const systemMode = await getSystemMode()
  const direction = i18n.langDirection[lang]

  return (
    <TranslationWrapper headersList={headersList} lang={lang}>
      <html
        id='__next'
        lang={lang}
        dir={direction}
        suppressHydrationWarning
        className={`${plusJakartaSans.variable} ${ibmPlexSansArabic.variable}`}
      >
        <body className='flex is-full min-bs-full flex-auto flex-col' suppressHydrationWarning>
          <InitColorSchemeScript attribute='data' defaultMode={systemMode} />

          {children}
          <Toaster
            position='bottom-right'
            toastOptions={{
              duration: 2000,
              style: {
                background: '#333',
                color: '#fff',
                borderRadius: '8px',

                padding: '16px'
              },

              success: {
                style: {
                  background: 'green'
                }
              },

              error: {
                style: {
                  background: 'red'
                }
              }
            }}
          />
        </body>
      </html>
    </TranslationWrapper>
  )
}

export default RootLayout
