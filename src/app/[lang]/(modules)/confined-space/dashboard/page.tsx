import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import ConfinedSpaceDashboard from '@/views/smss/confined-space/ConfinedSpaceDashboard'

const ConfinedSpaceDashboardPage = () => {
  return (
    <RouteGuard permission={PERMISSIONS.CONFINED_SPACES.VIEW}>
      <ConfinedSpaceDashboard />
    </RouteGuard>
  )
}

export default ConfinedSpaceDashboardPage
