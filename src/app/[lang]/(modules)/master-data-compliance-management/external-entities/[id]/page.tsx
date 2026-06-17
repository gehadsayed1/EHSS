import ExternalEntityUsers from '@/views/smss/module1/(external-entities)/ExternalEntityUsers'

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

export default async function ExternalEntityUsersPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { id } = await params

  await checkPagePermission(PERMISSIONS.EXTERNAL.VIEW_ONLY)

  return <ExternalEntityUsers id={id} />
}
