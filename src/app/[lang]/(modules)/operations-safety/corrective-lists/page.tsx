import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import Corrector from '@/views/smss/module2/inspections/inspection-corrective-actions/Corrector'

const CorrectiveListsPage = () => {
  return (
    <RouteGuard permission={PERMISSIONS.INSPECTIONS.VIEW}>
      <Corrector />
    </RouteGuard>
  )
}

export default CorrectiveListsPage
