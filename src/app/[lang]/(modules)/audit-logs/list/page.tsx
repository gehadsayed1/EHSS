/**
 * Audit Logs listing page — Server Component.
 *
 * Reads searchParams on the server so deep-linked / bookmarked filtered URLs
 * render the correct data on first load with no client-side loading flash.
 *
 * CRITICAL: Uses buildAuditLogQueryParamsFromUrl() — the same shared function
 * that useAuditLogs uses on the client. This guarantees SSR and React Query
 * produce byte-identical query strings, eliminating hydration mismatches.
 *
 * Flow:
 *   URL searchParams
 *     → buildAuditLogQueryParamsFromUrl()   [shared with client]
 *     → fetchAuditLogs(params)              [serverFetch, tagged cache]
 *     → AuditLogContainer(initialData)      [React Query seeded instantly]
 *     → subsequent interactions handled client-side by React Query
 */

import AuditLogContainer from '@/views/audit-logs/containers/AuditLogContainer'
import { fetchAuditLogs } from '@/server/queries/auditLogQueries'
import { buildAuditLogQueryParamsFromUrl } from '@/views/audit-logs/lib/params'

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

const AuditLogsListPage = async ({ searchParams }: Props) => {
  const sp = await searchParams

  await checkPagePermission(PERMISSIONS.AUDIT_LOG.VIEW)

  // Single shared function — identical param construction as the client hook.
  // No divergence possible between SSR and React Query.
  const params = buildAuditLogQueryParamsFromUrl(sp)

  // Graceful degradation — if SSR fetch fails, the client container
  // fetches on mount via React Query. The page never hard-errors.
  let initialData

  try {
    initialData = await fetchAuditLogs(params)
  } catch (err) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('[AuditLogsListPage] SSR fetch failed, falling back to client fetch:', err)
    }
  }

  return <AuditLogContainer initialData={initialData} />
}

export default AuditLogsListPage
