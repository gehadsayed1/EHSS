import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import IncidentDashboardView from '@/views/smss/module3/dashboard/IncidentDashboardView'

const IncidentDashboardPage = () => {
  return (
    <RouteGuard permission={PERMISSIONS.INCIDENTS.VIEW}>
      <IncidentDashboardView />
    </RouteGuard>
  )
}

export default IncidentDashboardPage
