import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import SessionEvaluationView from '@/views/modules/training/sessions/SessionEvaluationView'

const Page = () => {
  return (
    <RouteGuard permission={PERMISSIONS.TRAINING_EVALUATION.VIEW}>
      <SessionEvaluationView />
    </RouteGuard>
  )
}

export default Page
