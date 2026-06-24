import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import InspectionTypesSettings from '@/views/smss/module2/inspections-settings/InspectionTypesSettings'

const Page = () => {
  return (
    <RouteGuard permission={PERMISSIONS.INSPECTIONS.VIEW}>
      <InspectionTypesSettings />
    </RouteGuard>
  )
}

export default Page
