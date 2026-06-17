import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import CategoriesManagement from '@/views/smss/documentLibrary/CategoriesManagement'

const CategoriesManagementPage = () => {
  return <RouteGuard permission={PERMISSIONS.DOCUMENT_LIBRARY.VIEW}><CategoriesManagement /></RouteGuard>
}

export default CategoriesManagementPage
