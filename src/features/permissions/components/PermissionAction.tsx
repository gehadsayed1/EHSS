'use client'

import type { ReactElement, ReactNode } from 'react'
import { cloneElement } from 'react'

import { useAppPermission } from '@/hooks/usePermissions'
import type { AppPermission } from '@/types/smss/permissionsTypes'

interface PermissionActionProps {
  permission: AppPermission
  mode?: 'hide' | 'disable'
  fallback?: ReactNode
  children: ReactElement
}

export function PermissionAction({
  permission,
  mode = 'hide',
  fallback = null,
  children
}: PermissionActionProps) {
  const { hasPermission, isLoading } = useAppPermission()

  if (isLoading) return <>{fallback}</>

  if (!hasPermission(permission)) {
    if (mode === 'hide') return null
    if (mode === 'disable') return cloneElement(children as ReactElement<{ disabled?: boolean }>, { disabled: true })
  }

  return children
}
