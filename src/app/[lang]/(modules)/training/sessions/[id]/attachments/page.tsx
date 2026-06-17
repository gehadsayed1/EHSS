import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import SessionAttachmentsView from '@/views/modules/training/sessions/SessionAttachmentsView'

const Page = () => {
  return (
    <RouteGuard permission={PERMISSIONS.TRAINING_SESSIONS.VIEW}>
      <SessionAttachmentsView />
    </RouteGuard>
  )
}

export default Page
