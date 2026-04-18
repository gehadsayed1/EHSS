// hooks/usePermission.ts
import { useSelector } from 'react-redux'

import { selectPermissionsSet } from '@/redux-store/slices/userSlice'
import type { AppPermission } from '@/types/smss/permissionsTypes'

export const useAppPermission = () => {
  const permissionsSet = useSelector(selectPermissionsSet)

  const hasPermission = (permissionName: AppPermission | (string & {})): boolean => {
    if (!permissionName) return false

    return permissionsSet.has(permissionName.toLowerCase())
  }

  const hasAnyPermission = (permissionNames: (AppPermission | (string & {}))[]): boolean => {
    return permissionNames.some(p => hasPermission(p))
  }

  return { hasPermission, hasAnyPermission, permissions: permissionsSet }
}

/*
** Use
    const { hasPermission } = useAppPermission()

    console.log(hasPermission('Users.Create'))

**
*/
