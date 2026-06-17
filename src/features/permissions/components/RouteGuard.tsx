'use client'

import { useEffect, type ReactNode } from 'react'

import { useRouter } from 'next/navigation'

import { useAppPermission } from '@/hooks/usePermissions'
import type { AppPermission } from '@/types/smss/permissionsTypes'

interface RouteGuardProps {
  permission: AppPermission
  redirectTo?: string
  fallback?: ReactNode
  children: ReactNode
}

export function RouteGuard({
  permission,
  redirectTo = '/unauthorized',
  fallback = null,
  children
}: RouteGuardProps) {
  const { hasPermission, isReady } = useAppPermission()
  const router = useRouter()

  useEffect(() => {
    if (isReady && !hasPermission(permission)) {
      router.replace(redirectTo)
    }
  }, [isReady, hasPermission, permission, redirectTo, router])

  if (!isReady) return <>{fallback}</>
  if (!hasPermission(permission)) return null

  return <>{children}</>
}
