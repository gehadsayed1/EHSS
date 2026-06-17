import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import InspectionsStatistics from '@/views/smss/module2/inspections/InspectionsStatistics'

const InspectionsStatisticsPage = () => {
  return (
    <RouteGuard permission={PERMISSIONS.INSPECTIONS.VIEW}>
      <InspectionsStatistics />
    </RouteGuard>
  )
}

export default InspectionsStatisticsPage
