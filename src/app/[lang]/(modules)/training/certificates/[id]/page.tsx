import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import CertificateDetailsView from '@/views/modules/training/certificates/CertificateDetailsView'

const CertificateDetailsPage = () => {
  return (
    <RouteGuard permission={PERMISSIONS.TRAINING_CERTIFICATES.VIEW}>
      <CertificateDetailsView />
    </RouteGuard>
  )
}

export default CertificateDetailsPage
