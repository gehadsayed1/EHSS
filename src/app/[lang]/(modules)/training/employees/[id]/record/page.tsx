import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import EmployeeTrainingRecordView from '@/views/modules/training/employees/EmployeeTrainingRecordView'

const EmployeeTrainingRecordPage = () => {
  return (
    <RouteGuard permission={PERMISSIONS.TRAINING_ATTENDANCE.VIEW}>
      <EmployeeTrainingRecordView />
    </RouteGuard>
  )
}

export default EmployeeTrainingRecordPage
