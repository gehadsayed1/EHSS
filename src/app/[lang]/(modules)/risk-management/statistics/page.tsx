/**
 * Risk Statistics page — Server Component.
 *
 * Fetches statistics server-side with a 2-minute revalidation window.
 * RiskStatisticsView receives initialData and skips its own useEffect fetch,
 * so the dashboard renders with real data on first load — no skeleton flash.
 *
 * Falls back gracefully if the server fetch fails — RiskStatisticsView
 * will run its own client-side fetch on mount.
 *
 * No searchParams needed — statistics are aggregate, not filtered by URL state.
 */

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

import RiskStatisticsView from '@/views/smss/module6/statistics/RiskStatisticsView'
import { fetchStatistics } from '@/server/queries/statisticsQueries'

const RiskStatisticsPage = async () => {
  await checkPagePermission(PERMISSIONS.RISKS.VIEW)

  const initialData = await fetchStatistics().catch(err => {
    console.error('[RiskStatisticsPage] Server-side prefetch failed:', err)
    
return undefined
  })

  return <RiskStatisticsView initialData={initialData} />
}

export default RiskStatisticsPage
