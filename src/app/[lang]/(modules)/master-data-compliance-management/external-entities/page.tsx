import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import ExteralEntitiesTableList from '@/views/smss/module1/(external-entities)/ExternalEntitiesTableList'

const page = () => {
  return (
    <RouteGuard permission={PERMISSIONS.EXTERNAL.VIEW_ONLY}>
      <ExteralEntitiesTableList />
    </RouteGuard>
  )
}

export default page
