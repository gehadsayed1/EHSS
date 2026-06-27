// Third-party Imports
import { redirect } from 'next/navigation'

import { getServerSession } from 'next-auth'

// Type Imports
import type { Locale } from '@configs/i18n'
import type { ChildrenType } from '@core/types'

// Config Imports
import { authOptions } from '@/libs/auth'

export default async function AuthGuard({ children, locale }: ChildrenType & { locale: Locale }) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect(`/${locale}/login`)
  }

  // Token refresh failed — redirect to login so the user gets fresh credentials
  if (session.error === 'RefreshAccessTokenError') {
    redirect(`/${locale}/login`)
  }

  return <>{children}</>
}
