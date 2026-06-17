import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import SessionDetailsView from '@/views/modules/training/sessions/SessionDetailsView'

const SessionDetailPage = () => {
  return (
    <RouteGuard permission={PERMISSIONS.TRAINING_SESSIONS.VIEW}>
      <SessionDetailsView />
    </RouteGuard>
  )
}

export default SessionDetailPage
