import ContractViewPage from '@/views/smss/module1/(contracts)/ContractViewPage'

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

export default async function ContractViewRoute({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { id } = await params

  await checkPagePermission(PERMISSIONS.CONTRACTS.VIEW)

  return <ContractViewPage contractId={id} />
}
