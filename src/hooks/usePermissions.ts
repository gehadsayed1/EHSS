import { useCallback, useMemo } from 'react'

import { useSelector } from 'react-redux'

import { selectPermissionsSet } from '@/redux-store/slices/userSlice'
import type { AppPermission } from '@/types/smss/permissionsTypes'

export const useAppPermission = () => {
  const permissionsSet = useSelector(selectPermissionsSet)
  const status = useSelector((state: any) => state.user?.status)

  const isLoading = status === 'idle' || status === 'loading'
  const isReady = status === 'succeeded'

  const hasPermission = useCallback((permissionName: AppPermission | (string & {})): boolean => {
    if (!permissionName) return false

    return permissionsSet.has(permissionName.trim().toLowerCase())
  }, [permissionsSet])

  const hasAnyPermission = useCallback((permissionNames: (AppPermission | (string & {}))[]): boolean => {
    return permissionNames.some(p => hasPermission(p))
  }, [hasPermission])

  return useMemo(() => ({
    hasPermission,
    hasAnyPermission,
    permissions: permissionsSet,
    isLoading,
    isReady
  }), [hasPermission, hasAnyPermission, permissionsSet, isLoading, isReady])
}

/*
** Use
    const { hasPermission } = useAppPermission()

    console.log(hasPermission('Users.Create'))

**
*/
