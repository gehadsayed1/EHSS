// Next Imports
import { redirect } from 'next/navigation'

// Third-party Imports
import { getServerSession } from 'next-auth'

// Type Imports
import type { ChildrenType } from '@core/types'
import type { Locale } from '@configs/i18n'

// Config Imports
import { authOptions } from '@/libs/auth'
import themeConfig from '@configs/themeConfig'

// Util Imports
import { getLocalizedUrl } from '@/utils/i18n'

const GuestOnlyRoute = async ({ children, lang }: ChildrenType & { lang: Locale }) => {
  const session = await getServerSession(authOptions)

  console.log('[GuestOnlyRoute] lang:', lang, 'session.accessTokenExpires:', session?.accessTokenExpires, 'session.error:', session?.error, 'has session:', !!session)

  // Only redirect to dashboard if the session is fully valid.
  // If the access token is expired (or NaN from old sessions), stay on login.
  if (
    session &&
    !session.error &&
    typeof session.accessTokenExpires === 'number' &&
    !isNaN(session.accessTokenExpires) &&
    Date.now() < session.accessTokenExpires
  ) {
    redirect(getLocalizedUrl(themeConfig.homePageUrl, lang))
  }

  return <>{children}</>
}

export default GuestOnlyRoute
