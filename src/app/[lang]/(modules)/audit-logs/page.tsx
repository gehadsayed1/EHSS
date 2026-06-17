import { redirect } from 'next/navigation'

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

/**
 * Root redirect for /[lang]/audit-logs → /[lang]/audit-logs/dashboard
 *
 * Without this file, visiting /ar/audit-logs returns 404 because Next.js
 * App Router requires a page.tsx at every accessible route segment.
 */
type Props = {
  params: Promise<{ lang: string }>
}

const AuditLogsRootPage = async ({ params }: Props) => {
  const { lang } = await params

  await checkPagePermission(PERMISSIONS.AUDIT_LOG.VIEW)
  redirect(`/${lang}/audit-logs/dashboard`)
}

export default AuditLogsRootPage
