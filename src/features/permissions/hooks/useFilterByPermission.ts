'use client'

import { useMemo } from 'react'

import { useAppPermission } from '@/hooks/usePermissions'
import type { AppPermission } from '@/types/smss/permissionsTypes'

export function useFilterByPermission<T>(
  items: T[],
  getPermission: (item: T) => AppPermission | undefined | null
): T[] {
  const { hasPermission } = useAppPermission()

  return useMemo(() => {
    return items.filter(item => {
      const perm = getPermission(item)

      return !perm || hasPermission(perm)
    })
  }, [items, getPermission, hasPermission])
}
