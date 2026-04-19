'use client'

// React Imports
import { useEffect, useRef, type ReactNode } from 'react'

// Third-party Imports
import { Provider } from 'react-redux'

import { store } from '@/redux-store'
import { fetchUserWithPermissions, setUser } from './slices/userSlice'
import { useNotifications } from '@/hooks/useNotifications'

const ReduxProvider = ({ children, session }: { children: ReactNode; session?: any }) => {
  const lastFetchedUserId = useRef<string | null>(null)

  useEffect(() => {
    const userId = session?.user?.id
    const currentStatus = store.getState().user.status

    if (userId && userId !== lastFetchedUserId.current && currentStatus === 'idle') {
      console.log('Fetching Permissions for:', userId)

      lastFetchedUserId.current = userId

      store.dispatch(setUser(session))
      store.dispatch(fetchUserWithPermissions(userId))
    }
  }, [session])

  return <Provider store={store}>{children}</Provider>
}

export default ReduxProvider
