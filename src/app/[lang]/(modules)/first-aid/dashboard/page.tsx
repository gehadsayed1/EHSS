import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import FirstAidDashboard from '@/views/smss/first-aid/FirstAidDashboard'

const page = () => {
  return (
    <RouteGuard permission={PERMISSIONS.FIRST_AID.VIEW}>
      <FirstAidDashboard />
    </RouteGuard>
  )
}

export default page
