'use client'

import { cloneElement, useEffect, useState, type ReactElement, type ReactNode } from 'react'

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
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setHydrated(true)
  }, [])

  if (!hydrated || isLoading) return <>{fallback}</>

  if (!hasPermission(permission)) {
    if (mode === 'hide') return null
    if (mode === 'disable') return cloneElement(children as ReactElement<{ disabled?: boolean }>, { disabled: true })
  }

  return children
}
