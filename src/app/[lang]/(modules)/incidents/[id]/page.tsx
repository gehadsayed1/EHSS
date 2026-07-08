import IncidentDetailsView from '@/views/incidents/details/IncidentDetailsView'

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

export default async function IncidentDetailsPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { id } = await params

  await checkPagePermission([PERMISSIONS.INCIDENTS.VIEW, PERMISSIONS.INCIDENTS.CREATE, PERMISSIONS.INCIDENTS.EDIT, PERMISSIONS.INCIDENTS.APPROVE, PERMISSIONS.INCIDENTS.CLOSE, PERMISSIONS.INCIDENTS.ASSIGN])

  return <IncidentDetailsView id={id} />
}
