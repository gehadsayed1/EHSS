import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

import JSADetailView from '@/views/smss/module6/jsa/JSADetailView'

type Props = {
  params: Promise<{ id: string }>
}

const JSADetailPage = async ({ params }: Props) => {
  await checkPagePermission([PERMISSIONS.JSA.VIEW, PERMISSIONS.JSA.CREATE, PERMISSIONS.JSA.EDIT, PERMISSIONS.JSA.APPROVE])
  const { id } = await params

  return <JSADetailView id={id} />
}

export default JSADetailPage
