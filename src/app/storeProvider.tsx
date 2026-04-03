'use client'

import { useRef } from 'react'

import { Provider } from 'react-redux'

import type { AppStore } from '@/libs/redux/store'
import { makeStore } from '@/libs/redux/store'
import { setUser } from '@/libs/redux/userSlice'

interface Props {
  session: any
  children: React.ReactNode
}

export default function StoreProvider({ session, children }: Props) {
  const storeRef = useRef<AppStore>(undefined)

  if (!storeRef.current) {
    storeRef.current = makeStore()

    if (session) {
      storeRef.current.dispatch(setUser(session))
    }
  }

  return <Provider store={storeRef.current}>{children}</Provider>
}
