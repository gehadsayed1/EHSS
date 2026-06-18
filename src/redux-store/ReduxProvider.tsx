'use client'

// React Imports
import { useEffect, useRef, type ReactNode } from 'react'

// Third-party Imports
import { Provider } from 'react-redux'

import { signOut } from 'next-auth/react'

import { store } from '@/redux-store'
import { setUser, setPermissions } from './slices/userSlice'
import { setCompany } from './slices/companySlice'

const ReduxProvider = ({
  children,
  session,
  companyData
}: {
  children: ReactNode
  session?: any
  companyData?: any
}) => {
  const lastFetchedUserId = useRef<string | null>(null)
  const isCompanyInitialized = useRef(false)

  if (!isCompanyInitialized.current && companyData) {
    store.dispatch(setCompany(companyData))
    isCompanyInitialized.current = true
  }

  useEffect(() => {
    const userId = session?.user?.id

    if (userId && userId !== lastFetchedUserId.current) {
      lastFetchedUserId.current = userId

      store.dispatch(setUser(session?.user || session))

      const perms = session?.user?.permissions
      if (Array.isArray(perms) && perms.length > 0) {
        store.dispatch(setPermissions(perms))
      }
    }

    if (session?.error === 'RefreshAccessTokenError') {
      signOut({ callbackUrl: '/login' })
    }
  }, [session])

  return <Provider store={store}>{children}</Provider>
}

export default ReduxProvider
