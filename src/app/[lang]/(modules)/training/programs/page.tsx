import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import ProgramsList from '@/views/modules/training/programs/ProgramsList'

const Page = () => {
  return (
    <RouteGuard permission={PERMISSIONS.TRAINING_PROGRAMS.VIEW}>
      <ProgramsList />
    </RouteGuard>
  )
}

export default Page
