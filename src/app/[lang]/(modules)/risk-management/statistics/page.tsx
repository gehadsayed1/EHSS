/**
 * Risk Statistics page — Server Component.
 *
 * Fetches statistics server-side with a 2-minute revalidation window.
 * RiskStatisticsView receives initialData and skips its own useEffect fetch,
 * so the dashboard renders with real data on first load — no skeleton flash.
 *
 * Falls back gracefully if the server fetch fails — RiskStatisticsView
 * will run its own client-side fetch on mount.
 */

import RiskStatisticsView from '@/views/smss/module6/statistics/RiskStatisticsView'
import { fetchStatistics } from '@/server/queries/statisticsQueries'

const RiskStatisticsPage = async () => {
  let initialData

  try {
    initialData = await fetchStatistics()
  } catch (err) {
    console.error('[RiskStatisticsPage] Server-side prefetch failed:', err)
  }

  return <RiskStatisticsView initialData={initialData} />
}

export default RiskStatisticsPage
