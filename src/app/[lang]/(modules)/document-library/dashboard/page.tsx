import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import LibraryDashboard from '@/views/smss/documentLibrary/LibraryDashboard'

const LibraryDashboardPage = () => {
  return <RouteGuard permission={PERMISSIONS.DOCUMENT_LIBRARY.VIEW}><LibraryDashboard /></RouteGuard>
}

export default LibraryDashboardPage
