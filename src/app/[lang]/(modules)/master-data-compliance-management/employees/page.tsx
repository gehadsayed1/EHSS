import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import EmployeeTableList from '@/views/smss/module1/(employees)/EmployeesTableList'

const page = () => {
  return (
    <RouteGuard permission={PERMISSIONS.EMPLOYEES.VIEW}>
      <EmployeeTableList />
    </RouteGuard>
  )
}

export default page
