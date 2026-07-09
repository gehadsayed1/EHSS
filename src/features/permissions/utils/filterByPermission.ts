import { useAppPermission } from '@/hooks/usePermissions'
import type { AppPermission } from '@/types/smss/permissionsTypes'

export function filterByPermission<T>(
  items: T[],
  getPermission: (item: T) => AppPermission | undefined
): T[] {
  const { hasPermission } = useAppPermission()

  return items.filter(item => {
    const perm = getPermission(item)

    return !perm || hasPermission(perm)
  })
}
