import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import InspectionTypesSettings from '@/views/smss/module2/settings/inspection-types/InspectionTypesSettings'

const InspectionTypesSettingsPage = () => {
  return (
    <RouteGuard permission={PERMISSIONS.INSPECTIONS.VIEW}>
      <InspectionTypesSettings />
    </RouteGuard>
  )
}

export default InspectionTypesSettingsPage
