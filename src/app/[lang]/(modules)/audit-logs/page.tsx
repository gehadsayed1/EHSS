import { redirect } from 'next/navigation'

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
  redirect(`/${lang}/audit-logs/dashboard`)
}

export default AuditLogsRootPage
