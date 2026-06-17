import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import BoxesListClient from './BoxesListClient'

const page = () => {
  return (
    <RouteGuard permission={PERMISSIONS.FIRST_AID.VIEW}>
      <BoxesListClient />
    </RouteGuard>
  )
}

export default page
