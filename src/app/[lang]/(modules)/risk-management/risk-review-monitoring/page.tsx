/**
 * Risk Review Monitoring page — Server Component.
 *
 * Fetches the first page of reviews server-side so the table renders with
 * data on the initial HTML response — no loading spinner on first visit.
 *
 * RiskReviewMonitoringView receives initialData and skips its own initial
 * getAllReviewsPaged() call. Subsequent filter/page changes remain client-side.
 *
 * Falls back gracefully if the server fetch fails.
 */

import RiskReviewMonitoringView from '@/views/smss/module6/reviews/RiskReviewMonitoringView'
import { fetchAllReviewsPaged } from '@/server/queries/reviewQueries'

const RiskReviewMonitoringPage = async () => {
  let initialData

  try {
    initialData = await fetchAllReviewsPaged({ Page: 1, PageSize: 10 })
  } catch (err) {
    console.error('[RiskReviewMonitoringPage] Server-side prefetch failed:', err)
  }

  return <RiskReviewMonitoringView initialData={initialData} />
}

export default RiskReviewMonitoringPage
