import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import CreateBox from '@/views/smss/first-aid/CreateBox'

const page = () => {
  return (
    <RouteGuard permission={PERMISSIONS.FIRST_AID.CREATE}>
      <CreateBox />
    </RouteGuard>
  )
}

export default page
