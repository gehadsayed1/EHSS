import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import Settings from '@/views/smss/module2/settings/Settings'

const SettingsPage = () => {
  return (
    <RouteGuard permission={PERMISSIONS.INSPECTIONS.VIEW}>
      <Settings />
    </RouteGuard>
  )
}

export default SettingsPage
