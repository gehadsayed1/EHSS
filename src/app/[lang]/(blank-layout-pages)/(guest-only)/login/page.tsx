// Next Imports
import type { Metadata } from 'next'

import type { Locale } from '@configs/i18n'
import { i18n } from '@configs/i18n'

// Component Imports

// Server Action Imports
import { getServerMode } from '@core/utils/serverHelpers'
import Login from '@/views/smss/Login'
import GuestOnlyRoute from '@/hocs/GuestOnlyRoute'

export const metadata: Metadata = {
  title: 'Login',
  description: 'Login to your account'
}

const LoginPage = async (props: { params: Promise<{ lang: string }> }) => {
  const params = await props.params

  // Vars
  const mode = await getServerMode()
  const lang: Locale = i18n.locales.includes(params.lang as Locale) ? (params.lang as Locale) : i18n.defaultLocale

  return (
    <GuestOnlyRoute lang={lang}>
      <Login mode={mode} />
    </GuestOnlyRoute>
  )
}

export default LoginPage
