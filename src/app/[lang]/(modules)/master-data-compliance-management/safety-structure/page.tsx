import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import SafetyStructure from '@/views/smss/module1/(safetyStructure)/SafetyStructure'

const SafetyStructurePage = () => {
  return (
    <RouteGuard permission={PERMISSIONS.SAFETY_ROLES.VIEW}>
      <SafetyStructure />
    </RouteGuard>
  )
}

export default SafetyStructurePage
