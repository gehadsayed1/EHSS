import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

import HazardDetailView from '@/views/smss/module6/hazards/HazardDetailView'

type Props = {
  params: Promise<{ id: string; tab: string }>
}

const HazardDetailPage = async ({ params }: Props) => {
  await checkPagePermission([PERMISSIONS.HAZARDS.VIEW, PERMISSIONS.HAZARDS.CREATE, PERMISSIONS.HAZARDS.EDIT, PERMISSIONS.HAZARDS.LINK])
  const { id } = await params

  return <HazardDetailView id={id} />
}

export default HazardDetailPage
