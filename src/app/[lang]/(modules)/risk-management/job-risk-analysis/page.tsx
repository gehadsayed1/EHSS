/**
 * Job Risk Analysis (JSA) listing page — Server Component.
 *
 * Fetches the first page of JSAs + form lookup data (departments, sites)
 * server-side so the table and edit modal open instantly with no loading.
 */

import { redirectActionOnlyUser } from '@/features/permissions/utils/redirectActionOnlyUser'

import JSAListTable from '@/views/smss/module6/jsa/JSAListTable'
import { fetchJSAPaged } from '@/server/queries/jsaQueries'
import { fetchDepartments, fetchSites } from '@/server/queries/lookupQueries'
import { parsePage, parsePageSize } from '@/lib/pagination'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

const JobRiskAnalysisPage = async ({ searchParams }: Props) => {
  await redirectActionOnlyUser('JSA', [12])
  const params = await searchParams

  const [initialData, departments, sites] = await Promise.all([
    fetchJSAPaged({
      Page: parsePage(params),
      PageSize: parsePageSize(params),
      SearchTerm: typeof params.SearchTerm === 'string' ? params.SearchTerm : undefined,
      status: typeof params.status === 'string' ? params.status : undefined
    }).catch(() => undefined),
    fetchDepartments(),
    fetchSites()
  ])

  return <JSAListTable initialData={initialData} departments={departments} sites={sites} />
}

export default JobRiskAnalysisPage
