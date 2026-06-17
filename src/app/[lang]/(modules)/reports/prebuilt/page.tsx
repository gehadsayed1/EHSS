/**
 * Prebuilt Reports — SSR entry point.
 * No server data needed — static card grid with client-side download triggers.
 */

import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import PrebuiltReportsView from '@/views/smss/reports/PrebuiltReportsView'

const PrebuiltReportsPage = () => (
  <RouteGuard permission={PERMISSIONS.REPORTS.VIEW}>
    <PrebuiltReportsView />
  </RouteGuard>
)

export default PrebuiltReportsPage
