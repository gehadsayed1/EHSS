import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import DocumentLibraryClient from './DocumentLibraryClient'

const DocumentLibraryPage = () => {
  return <RouteGuard permission={PERMISSIONS.DOCUMENT_LIBRARY.VIEW}><DocumentLibraryClient /></RouteGuard>
}

export default DocumentLibraryPage
