import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import SessionsList from '@/views/modules/training/sessions/SessionsList'

const TrainingSessionsPage = () => {
  return (
    <RouteGuard permission={PERMISSIONS.TRAINING_SESSIONS.VIEW}>
      <SessionsList />
    </RouteGuard>
  )
}

export default TrainingSessionsPage
