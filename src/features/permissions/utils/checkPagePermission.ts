import { redirect } from 'next/navigation'

import { getServerSession } from 'next-auth'

import { authOptions } from '@/libs/auth'
import type { AppPermission } from '@/types/smss/permissionsTypes'

export async function checkPagePermission(permission: AppPermission) {
  const session = await getServerSession(authOptions)

  if (!session?.user?.permissions?.includes(permission)) {
    redirect('/unauthorized')
  }
}
