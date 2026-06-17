import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import InspectionChecklistsSettings from '@/views/smss/module2/settings/inspection-checklists/InspectionChecklistsSettings'

const InspectionChecklistsSettingsPage = () => {
  return (
    <RouteGuard permission={PERMISSIONS.INSPECTIONS.VIEW}>
      <InspectionChecklistsSettings />
    </RouteGuard>
  )
}

export default InspectionChecklistsSettingsPage
