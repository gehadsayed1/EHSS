import SafetyRoleDetails from '@/views/smss/module1/(safetyStructure)/SafetyRoleDetails'

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

export default async function SafetyRoleDetailsPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { id } = await params

  await checkPagePermission(PERMISSIONS.SAFETY_ROLES.VIEW)

  return <SafetyRoleDetails id={id} />
}
