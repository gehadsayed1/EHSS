import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import UsersTableList from '@/views/smss/module1/userPermissions/UsersTableList'

const page = () => {
  return (
    <RouteGuard permission={PERMISSIONS.USERS.VIEW}>
      <UsersTableList />
    </RouteGuard>
  )
}

export default page
