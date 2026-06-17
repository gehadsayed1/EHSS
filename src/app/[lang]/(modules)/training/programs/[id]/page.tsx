import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import ProgramDetailsView from '@/views/modules/training/programs/ProgramDetailsView'

const ProgramDetailsPage = () => {
  return (
    <RouteGuard permission={PERMISSIONS.TRAINING_PROGRAMS.VIEW}>
      <ProgramDetailsView />
    </RouteGuard>
  )
}

export default ProgramDetailsPage
