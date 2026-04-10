'use client'

// React Imports
import { useEffect, type ReactNode } from 'react'

// Third-party Imports
import { Provider } from 'react-redux'

import { store } from '@/redux-store'
import { setUser } from './slices/userSlice'

const ReduxProvider = ({ children, session }: { children: ReactNode; session?: any }) => {
  useEffect(() => {
    if (session) {
      store.dispatch(setUser(session))
    }
  }, [session])

  return <Provider store={store}>{children}</Provider>
}

export default ReduxProvider
