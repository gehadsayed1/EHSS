import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import ObservationDashboard from '@/views/smss/observation/ObservationDashboard'

const ObservationDashboardPage = () => (
  <RouteGuard permission={PERMISSIONS.OBSERVATIONS.VIEW}>
    <ObservationDashboard />
  </RouteGuard>
)

export default ObservationDashboardPage
