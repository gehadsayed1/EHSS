import RecordUsage from '@/views/smss/first-aid/RecordUsage'

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

const page = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params

  await checkPagePermission(PERMISSIONS.FIRST_AID.VIEW)

  return <RecordUsage boxId={id} />
}

export default page
