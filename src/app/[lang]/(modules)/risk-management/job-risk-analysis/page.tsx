/**
 * Job Risk Analysis (JSA) listing page — Server Component.
 *
 * Fetches the first page of JSAs server-side so the table renders with data
 * on the initial HTML response — no loading spinner on first visit.
 *
 * JSAListTable receives initialData and skips its own initial getJSAPaged() call.
 * Subsequent filter/page changes remain fully client-side.
 *
 * Falls back gracefully if the server fetch fails.
 */

import JSAListTable from '@/views/smss/module6/jsa/JSAListTable'
import { fetchJSAPaged } from '@/server/queries/jsaQueries'

const JobRiskAnalysisPage = async () => {
  let initialData

  try {
    initialData = await fetchJSAPaged({ Page: 1, PageSize: 10 })
  } catch (err) {
    console.error('[JobRiskAnalysisPage] Server-side prefetch failed:', err)
  }

  return <JSAListTable initialData={initialData} />
}

export default JobRiskAnalysisPage
