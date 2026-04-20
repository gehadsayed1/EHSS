/**
 * Risk Review Monitoring page — Server Component.
 *
 * Fetches the first page of reviews server-side so the table renders with
 * data on the initial HTML response — no loading spinner on first visit.
 *
 * searchParams is typed as Promise<...> per Next.js 15+ requirement.
 * Consumes SearchTerm, page, and pageSize from the URL so deep-linked
 * filtered URLs render the correct data on first load.
 *
 * Falls back gracefully if the server fetch fails.
 */

import RiskReviewMonitoringView from '@/views/smss/module6/reviews/RiskReviewMonitoringView'
import { fetchAllReviewsPaged } from '@/server/queries/reviewQueries'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

const RiskReviewMonitoringPage = async ({ searchParams }: Props) => {
  const params = await searchParams

  const initialData = await fetchAllReviewsPaged({
    Page: params.page ? Number(params.page) : 1,
    PageSize: params.pageSize ? Number(params.pageSize) : 10,
    SearchTerm: typeof params.SearchTerm === 'string' ? params.SearchTerm : undefined
  }).catch(err => {
    console.error('[RiskReviewMonitoringPage] Server-side prefetch failed:', err)
    return undefined
  })

  return <RiskReviewMonitoringView initialData={initialData} />
}

export default RiskReviewMonitoringPage
