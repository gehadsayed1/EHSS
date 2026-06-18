import { getServerSession } from 'next-auth'

import { authOptions } from '@/libs/auth'
import type { AppPermission } from '@/types/smss/permissionsTypes'

export async function requirePermission(permission: AppPermission) {
  const session = await getServerSession(authOptions)

  if (!session?.user) throw new Error('Unauthenticated')

  const userRoles = session.user.roles as string[] | undefined

  if (userRoles?.includes('Admin')) return

  if (!session.user.permissions?.includes(permission)) {
    throw new Error('Forbidden')
  }
}
