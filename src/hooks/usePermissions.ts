import { useCallback, useMemo } from 'react'

import { useSelector } from 'react-redux'

import { selectPermissionsSet, selectCurrentUserRoles } from '@/redux-store/slices/userSlice'
import type { AppPermission } from '@/types/smss/permissionsTypes'

export const useAppPermission = () => {
  const permissionsSet = useSelector(selectPermissionsSet)
  const userRoles = useSelector(selectCurrentUserRoles)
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

  const hasAnyRole = useCallback((...roles: string[]): boolean => {
    if (!roles || roles.length === 0) return true

    return roles.some(r => userRoles.includes(r))
  }, [userRoles])

  return useMemo(() => ({
    hasPermission,
    hasAnyPermission,
    hasAnyRole,
    permissions: permissionsSet,
    isLoading,
    isReady
  }), [hasPermission, hasAnyPermission, hasAnyRole, permissionsSet, isLoading, isReady])
}

/*
** Use
    const { hasPermission } = useAppPermission()

    console.log(hasPermission('Users.Create'))

**
*/
