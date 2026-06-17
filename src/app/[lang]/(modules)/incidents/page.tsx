import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import IncidentList from '@/views/smss/module3/incidents/IncidentList'

const Page = () => {
  return (
    <RouteGuard permission={PERMISSIONS.INCIDENTS.VIEW}>
      <IncidentList />
    </RouteGuard>
  )
}

export default Page
