import IncidentDetailsView from '@/views/incidents/details/IncidentDetailsView'

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

export default async function IncidentDetailsPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { id } = await params

  await checkPagePermission(PERMISSIONS.INCIDENTS.VIEW)

  return <IncidentDetailsView id={id} />
}
