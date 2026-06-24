import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import InspectionChecklistsSettings from '@/views/smss/module2/inspections-settings/InspectionChecklistsSettings'

const Page = () => {
  return (
    <RouteGuard permission={PERMISSIONS.INSPECTIONS.VIEW}>
      <InspectionChecklistsSettings />
    </RouteGuard>
  )
}

export default Page
