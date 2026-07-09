'use client'

import { useEffect, useState, type ReactNode } from 'react'

import { useRouter } from 'next/navigation'

import { useAppPermission } from '@/hooks/usePermissions'
import type { AppPermission } from '@/types/smss/permissionsTypes'

interface RouteGuardProps {
  permission: AppPermission | AppPermission[]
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
  const { hasPermission, hasAnyPermission, hasAnyRole, isReady } = useAppPermission()
  const [hydrated, setHydrated] = useState(false)
  const router = useRouter()

  useEffect(() => {
    setHydrated(true)
  }, [])

  const perms = Array.isArray(permission) ? permission : [permission]
  const isAuthorized = isReady && hasAnyPermission(perms) && (!requiredRoles?.length || hasAnyRole(...requiredRoles))

  useEffect(() => {
    if (isReady && !isAuthorized) {
      router.replace(redirectTo)
    }
  }, [isReady, isAuthorized, redirectTo, router])

  if (!hydrated || !isReady) return <>{fallback}</>
  if (!isAuthorized) return null

  return <>{children}</>
}
