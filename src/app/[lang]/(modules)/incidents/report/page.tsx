import { redirect } from 'next/navigation'

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

export default async function ReportIncidentPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params

  await checkPagePermission(PERMISSIONS.INCIDENTS.VIEW)
  redirect(`/${lang}/incidents`)
}
