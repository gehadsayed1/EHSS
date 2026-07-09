/**
 * Risk Review Monitoring page — Server Component.
 *
 * Fetches the first page of reviews server-side so the table renders with
 * data on the initial HTML response — no loading spinner on first visit.
 *
 * searchParams is typed as Promise<...> per Next.js 15+ requirement.
 * Falls back gracefully if the server fetch fails.
 */

import { redirectActionOnlyUser } from '@/features/permissions/utils/redirectActionOnlyUser'

import RiskReviewMonitoringView from '@/views/smss/module6/reviews/RiskReviewMonitoringView'
import { fetchAllReviewsPaged } from '@/server/queries/reviewQueries'
import { parsePage, parsePageSize } from '@/lib/pagination'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

const RiskReviewMonitoringPage = async ({ searchParams }: Props) => {
  await redirectActionOnlyUser('RiskReviews', [10])
  const params = await searchParams

  const initialData = await fetchAllReviewsPaged({
    Page: parsePage(params),
    PageSize: parsePageSize(params),
    SearchTerm: typeof params.SearchTerm === 'string' ? params.SearchTerm : undefined
  }).catch(err => {
    console.error('[RiskReviewMonitoringPage] Server-side prefetch failed:', err)
    
return undefined
  })

  return <RiskReviewMonitoringView initialData={initialData} />
}

export default RiskReviewMonitoringPage
