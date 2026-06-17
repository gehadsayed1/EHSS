import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import EvacuationDashboard from '@/views/smss/evacuation/EvacuationDashboard'

const EvacuationDashboardPage = () => (
  <RouteGuard permission={PERMISSIONS.EVACUATION.VIEW}>
    <EvacuationDashboard />
  </RouteGuard>
)

export default EvacuationDashboardPage
