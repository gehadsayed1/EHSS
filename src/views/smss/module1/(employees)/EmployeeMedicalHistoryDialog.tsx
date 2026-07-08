import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

const EmployeeMedicalHistoryDialog = () => {
  return (
    <PermissionGate permission={PERMISSIONS.EMPLOYEES.HEALTH_VIEW}>
      <></>
    </PermissionGate>
  )
}

export default EmployeeMedicalHistoryDialog
