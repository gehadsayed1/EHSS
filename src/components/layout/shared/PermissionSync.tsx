'use client'

import { useEffect } from 'react'

import { useSession } from 'next-auth/react'
import { useDispatch } from 'react-redux'

import { setPermissions } from '@/redux-store/slices/userSlice'

export function PermissionSync() {
  const { data: session } = useSession()
  const dispatch = useDispatch()

  useEffect(() => {
    if (session?.user?.permissions) {
      dispatch(setPermissions(session.user.permissions))
    }
  }, [dispatch, session?.user?.permissions])

  return null
}
