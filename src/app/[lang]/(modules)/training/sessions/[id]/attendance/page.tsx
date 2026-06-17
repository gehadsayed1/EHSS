import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import SessionAttendanceView from '@/views/modules/training/sessions/SessionAttendanceView'

const Page = () => {
  return (
    <RouteGuard permission={PERMISSIONS.TRAINING_ATTENDANCE.VIEW}>
      <SessionAttendanceView />
    </RouteGuard>
  )
}

export default Page
