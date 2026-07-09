/**
 * Risk detail layout — Server Component.
 *
 * NOTE: SSR prefetch is disabled because the Next.js server process cannot
 * reach the backend API directly. All data fetching happens client-side
 * via RiskDetailLayout using the browser's axios instance.
 */

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import RiskDetailLayout from '@/views/smss/module6/details/RiskDetailLayout'

type Props = {
  children: React.ReactNode
  params: Promise<{ id: string; lang: string }>
}

const RiskLayout = async ({ children, params }: Props) => {
  const { id } = await params

  await checkPagePermission([PERMISSIONS.RISKS.VIEW, PERMISSIONS.RISKS.CREATE, PERMISSIONS.RISKS.EDIT, PERMISSIONS.RISKS.CLOSE, PERMISSIONS.RISKS.ASSESS])

  return <RiskDetailLayout id={id}>{children}</RiskDetailLayout>
}

export default RiskLayout
