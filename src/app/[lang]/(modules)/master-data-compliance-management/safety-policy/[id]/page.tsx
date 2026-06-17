import SafetyPolicyViewPage from '@/views/smss/module1/(safetyPolicy)/SafetyPolicyViewPage'

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

export default async function SafetyPolicyViewRoute({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { id } = await params

  await checkPagePermission(PERMISSIONS.SAFETY_POLICY.VIEW)

  return <SafetyPolicyViewPage policyId={id} />
}
