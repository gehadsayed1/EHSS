import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import SafetyPolicy from '@/views/smss/module1/(safetyPolicy)/SafetyPolicy'

const SafetyPolicyPage = () => {
  return (
    <RouteGuard permission={PERMISSIONS.SAFETY_POLICY.VIEW}>
      <SafetyPolicy />
    </RouteGuard>
  )
}

export default SafetyPolicyPage
