import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import LicensesTableList from '@/views/smss/module1/(licenses)/LicensesTableList'

const page = () => {
  return (
    <RouteGuard permission={PERMISSIONS.LICENSES.VIEW}>
      <LicensesTableList />
    </RouteGuard>
  )
}

export default page
