import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import PlansList from '@/views/modules/training/plans/PlansList'

const TrainingPlansPage = () => {
  return (
    <RouteGuard permission={PERMISSIONS.TRAINING_PLANS.VIEW}>
      <PlansList />
    </RouteGuard>
  )
}

export default TrainingPlansPage
