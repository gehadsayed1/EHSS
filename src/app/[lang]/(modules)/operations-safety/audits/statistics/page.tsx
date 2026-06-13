/**
 * Audit Statistics page — Server Component.
 *
 * Fetches statistics server-side with a 2-minute revalidation window.
 * AuditStatisticsView receives initialData and skips its own useEffect fetch,
 * so the dashboard renders with real data on first load — no skeleton flash.
 *
 * Falls back gracefully if the server fetch fails — AuditStatisticsView
 * will run its own client-side fetch on mount.
 */

import AuditStatisticsView from '@/views/smss/module2/audits/AuditStatisticsView'
import { fetchAuditStatistics } from '@/server/queries/auditQueries'

const AuditStatisticsPage = async () => {
  const initialData = await fetchAuditStatistics()
    .catch(err => {
      console.error('[AuditStatisticsPage] Server-side prefetch failed:', err)
      return undefined
    })
    .then(r => r ?? undefined)

  return <AuditStatisticsView initialData={initialData} />
}

export default AuditStatisticsPage
