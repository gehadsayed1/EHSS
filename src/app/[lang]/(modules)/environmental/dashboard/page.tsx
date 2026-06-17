import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import EnvironmentalDashboard from '@/views/smss/environmental/EnvironmentalDashboard'

const EnvironmentalDashboardPage = () => (
  <RouteGuard permission={PERMISSIONS.ENVIRONMENTAL.VIEW}>
    <EnvironmentalDashboard />
  </RouteGuard>
)

export default EnvironmentalDashboardPage
