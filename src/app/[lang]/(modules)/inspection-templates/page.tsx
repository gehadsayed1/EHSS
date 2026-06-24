import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import InspectionTemplatesPage from '@/views/smss/module2/inspections-settings/InspectionTemplatesPage'

const Page = () => {
  return (
    <RouteGuard permission={PERMISSIONS.INSPECTIONS.VIEW}>
      <InspectionTemplatesPage />
    </RouteGuard>
  )
}

export default Page
