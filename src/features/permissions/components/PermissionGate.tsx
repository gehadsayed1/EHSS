'use client'

import { useEffect, useState, type ReactNode } from 'react'

import { useAppPermission } from '@/hooks/usePermissions'
import type { AppPermission } from '@/types/smss/permissionsTypes'

interface PermissionGateProps {
  permission: AppPermission
  fallback?: ReactNode
  children: ReactNode
}

export function PermissionGate({ permission, fallback = null, children }: PermissionGateProps) {
  const { hasPermission, isLoading } = useAppPermission()
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setHydrated(true)
  }, [])

  if (!hydrated || isLoading) return <>{fallback}</>
  if (!hasPermission(permission)) return null

  return <>{children}</>
}
