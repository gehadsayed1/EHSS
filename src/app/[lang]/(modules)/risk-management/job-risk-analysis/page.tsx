/**
 * Job Risk Analysis (JSA) listing page — Server Component.
 *
 * Fetches the first page of JSAs server-side so the table renders with data
 * on the initial HTML response — no loading spinner on first visit.
 *
 * searchParams is typed as Promise<...> per Next.js 15+ requirement.
 * Consumes SearchTerm, status, page, and pageSize from the URL so deep-linked
 * filtered URLs render the correct data on first load.
 *
 * Falls back gracefully if the server fetch fails.
 */

import JSAListTable from '@/views/smss/module6/jsa/JSAListTable'
import { fetchJSAPaged } from '@/server/queries/jsaQueries'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

const JobRiskAnalysisPage = async ({ searchParams }: Props) => {
  const params = await searchParams

  const initialData = await fetchJSAPaged({
    Page: params.page ? Number(params.page) : 1,
    PageSize: params.pageSize ? Number(params.pageSize) : 10,
    SearchTerm: typeof params.SearchTerm === 'string' ? params.SearchTerm : undefined,
    status: typeof params.status === 'string' ? params.status : undefined
  }).catch(err => {
    console.error('[JobRiskAnalysisPage] Server-side prefetch failed:', err)
    return undefined
  })

  return <JSAListTable initialData={initialData} />
}

export default JobRiskAnalysisPage
