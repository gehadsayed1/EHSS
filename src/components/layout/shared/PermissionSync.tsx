'use client'

import { useEffect, useRef } from 'react'

import { useSession } from 'next-auth/react'
import { useDispatch } from 'react-redux'

import axiosInstance from '@/libs/axios'
import { setPermissions, setStatusLoading } from '@/redux-store/slices/userSlice'

export function PermissionSync() {
  const { data: session } = useSession()
  const dispatch = useDispatch()
  const hasInitialized = useRef(false)

  useEffect(() => {
    if (!session?.user?.id || hasInitialized.current) return
    hasInitialized.current = true

    dispatch(setStatusLoading())

    axiosInstance
      .get<string[]>('/UserPermissions/current')
      .then(res => {
        if (Array.isArray(res.data)) {
          dispatch(setPermissions(res.data))
        } else {
          throw new Error('Unexpected response format')
        }
      })
      .catch(() => {
        dispatch(setPermissions(session.user?.permissions ?? []))
      })
  }, [dispatch, session])

  return null
}
