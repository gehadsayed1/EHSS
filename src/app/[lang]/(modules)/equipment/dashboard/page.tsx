import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import EquipmentDashboard from '@/views/smss/equipment/EquipmentDashboard'

const EquipmentDashboardPage = () => (
  <RouteGuard permission={PERMISSIONS.EQUIPMENT.VIEW}>
    <EquipmentDashboard />
  </RouteGuard>
)

export default EquipmentDashboardPage
