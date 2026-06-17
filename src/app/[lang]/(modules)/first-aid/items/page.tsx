import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import ItemsCatalogClient from './ItemsCatalogClient'

const page = () => {
  return (
    <RouteGuard permission={PERMISSIONS.FIRST_AID.VIEW}>
      <ItemsCatalogClient />
    </RouteGuard>
  )
}

export default page
