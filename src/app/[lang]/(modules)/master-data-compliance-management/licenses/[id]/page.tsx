import LicenseViewPage from '@/views/smss/module1/(licenses)/LicenseViewPage'

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

export default async function LicenseViewRoute({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { id } = await params

  await checkPagePermission(PERMISSIONS.LICENSES.VIEW)

  return <LicenseViewPage licenseId={id} />
}
