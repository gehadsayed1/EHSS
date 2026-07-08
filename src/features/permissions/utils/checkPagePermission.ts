import { redirect } from 'next/navigation'

import { getServerSession } from 'next-auth'

import { authOptions } from '@/libs/auth'
import type { AppPermission } from '@/types/smss/permissionsTypes'

export async function checkPagePermission(permission: AppPermission | AppPermission[]) {
  const session = await getServerSession(authOptions)

  if (!session?.user) {
    redirect('/unauthorized')
  }

  const userRoles = session.user.roles as string[] | undefined

  if (userRoles?.includes('Admin')) return

  const perms = Array.isArray(permission) ? permission : [permission]

  if (!perms.some(p => session.user.permissions?.includes(p))) {
    redirect('/unauthorized')
  }
}
