import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import DepartmentsSitesTableList from '@/views/smss/module1/departmentsSites/DepartmentsSitesTableList'

const page = () => {
  return (
    <RouteGuard permission={PERMISSIONS.DEPARTMENTS.VIEW}>
      <DepartmentsSitesTableList />
    </RouteGuard>
  )
}

export default page
