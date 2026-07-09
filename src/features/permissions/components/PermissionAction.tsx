'use client'

import { cloneElement, type ReactElement } from 'react'

import { useAppPermission } from '@/hooks/usePermissions'
import type { AppPermission } from '@/types/smss/permissionsTypes'

interface PermissionActionProps {
  permission: AppPermission
  mode?: 'hide' | 'disable' | 'readonly'
  children: ReactElement
  fallback?: React.ReactNode
}

export function PermissionAction({
  permission,
  mode = 'hide',
  children,
  fallback = null
}: PermissionActionProps) {
  const { hasPermission } = useAppPermission()

  if (!hasPermission(permission)) {
    if (mode === 'hide') return <>{fallback}</>
    if (mode === 'disable') return cloneElement(children as ReactElement<{ disabled?: boolean }>, { disabled: true })
    if (mode === 'readonly') return cloneElement(children as ReactElement<{ readOnly?: boolean }>, { readOnly: true })
  }

  return children
}
