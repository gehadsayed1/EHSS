'use client'

import { useEffect, type ReactNode } from 'react'

import { useRouter } from 'next/navigation'

import { useAppPermission } from '@/hooks/usePermissions'
import type { AppPermission } from '@/types/smss/permissionsTypes'

interface RouteGuardProps {
  permission: AppPermission
  requiredRoles?: string[]
  redirectTo?: string
  fallback?: ReactNode
  children: ReactNode
}

export function RouteGuard({
  permission,
  requiredRoles,
  redirectTo = '/unauthorized',
  fallback = null,
  children
}: RouteGuardProps) {
  const { hasPermission, hasAnyRole, isReady } = useAppPermission()
  const router = useRouter()

  const isAuthorized = isReady && hasPermission(permission) && (!requiredRoles?.length || hasAnyRole(...requiredRoles))

  useEffect(() => {
    if (isReady && !isAuthorized) {
      router.replace(redirectTo)
    }
  }, [isReady, isAuthorized, redirectTo, router])

  if (!isReady) return <>{fallback}</>
  if (!isAuthorized) return null

  return <>{children}</>
}
