import { redirect } from 'next/navigation'

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  params: Promise<{ id: string }>
}

const HazardDetailRedirect = async ({ params }: Props) => {
  await checkPagePermission([PERMISSIONS.HAZARDS.VIEW, PERMISSIONS.HAZARDS.CREATE, PERMISSIONS.HAZARDS.EDIT, PERMISSIONS.HAZARDS.LINK])
  const { id } = await params

  redirect(`./${id}/overview`)
}

export default HazardDetailRedirect
