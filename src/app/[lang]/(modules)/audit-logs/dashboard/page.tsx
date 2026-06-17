import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import AuditLogsDashboard from '@/views/smss/audit-logs/AuditLogsDashboard'

const AuditLogsDashboardPage = () => (
  <RouteGuard permission={PERMISSIONS.AUDIT_LOG.VIEW}>
    <AuditLogsDashboard />
  </RouteGuard>
)

export default AuditLogsDashboardPage
