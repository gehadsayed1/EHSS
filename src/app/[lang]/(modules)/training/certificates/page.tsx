import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import CertificatesListClient from './CertificatesListClient'

const CertificatesPage = () => {
  return (
    <RouteGuard permission={PERMISSIONS.TRAINING_CERTIFICATES.VIEW}>
      <CertificatesListClient />
    </RouteGuard>
  )
}

export default CertificatesPage
