// Type Imports
import { getServerSession } from 'next-auth'

import type { ChildrenType, Direction } from '@core/types'

// Context Imports
import { NextAuthProvider } from '@/contexts/nextAuthProvider'
import { VerticalNavProvider } from '@menu/contexts/verticalNavContext'
import { SettingsProvider } from '@core/contexts/settingsContext'
import ThemeProvider from '@components/theme'

// Styled Component Imports
import AppReactToastify from '@/libs/styles/AppReactToastify'

// Util Imports
import { getMode, getSettingsFromCookie, getSystemMode } from '@core/utils/serverHelpers'
import { authOptions } from '@/libs/auth'
import ReduxProvider from '@/redux-store/ReduxProvider'

// Notification module — single connection owner, mounted once here
import { NotificationInitializer } from '@/modules/notifications/components/NotificationInitializer'
import { PermissionSync } from '@/components/layout/shared/PermissionSync'

// Evacuation overlay — full-screen alert on emergency notifications
import EvacuationOverlay from '@/components/ssmsComponents/EvacuationOverlay'

type Props = ChildrenType & {
  direction: Direction
}

const Providers = async (props: Props) => {
  // Props
  const { children, direction } = props

  // Vars
  const mode = await getMode()
  const settingsCookie = await getSettingsFromCookie()
  const systemMode = await getSystemMode()
  const session = await getServerSession(authOptions)

  return (
    <NextAuthProvider basePath={process.env.NEXTAUTH_BASEPATH}>
      <VerticalNavProvider>
        <SettingsProvider settingsCookie={settingsCookie} mode={mode}>
          <ThemeProvider direction={direction} systemMode={systemMode}>
            <ReduxProvider session={session}>
              {/* Single SignalR connection + initial data fetch for notifications — only when authenticated */}
              {session && <NotificationInitializer />}
              <EvacuationOverlay />
              <PermissionSync />
              {children}
            </ReduxProvider>
            <AppReactToastify direction={direction} hideProgressBar />
          </ThemeProvider>
        </SettingsProvider>
      </VerticalNavProvider>
    </NextAuthProvider>
  )
}

export default Providers
