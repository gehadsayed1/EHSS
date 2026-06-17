import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import AlertsClient from './AlertsClient'

const page = () => {
  return (
    <RouteGuard permission={PERMISSIONS.FIRST_AID.VIEW}>
      <AlertsClient />
    </RouteGuard>
  )
}

export default page
