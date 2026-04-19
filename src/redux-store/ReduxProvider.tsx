'use client'

// React Imports
import { useEffect, useRef, type ReactNode } from 'react'

// Third-party Imports
import { Provider } from 'react-redux'

import { store } from '@/redux-store'
import { fetchUserWithPermissions, setUser } from './slices/userSlice'

const ReduxProvider = ({ children, session }: { children: ReactNode; session?: any }) => {
  const lastFetchedUserId = useRef<string | null>(null)

  useEffect(() => {
    const userId = session?.user?.id

    if (userId && userId !== lastFetchedUserId.current) {
      console.log('Fetching Permissions for:', userId)

      lastFetchedUserId.current = userId

      Promise.all([store.dispatch(setUser(session)), store.dispatch(fetchUserWithPermissions(userId))])
    }
  }, [session])

  return <Provider store={store}>{children}</Provider>
}

export default ReduxProvider
