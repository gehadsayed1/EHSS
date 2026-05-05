/**
 * Reports List — SSR entry point.
 *
 * Fetches the first page of reports server-side.
 * Passes initialData to the client container which hydrates without a loading flash.
 */

import { parsePage, parsePageSize } from '@/lib/pagination'
import { fetchReports } from '@/server/queries/reportQueries'
import ReportsListView from '@/views/smss/reports/ReportsListView'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

const ReportsListPage = async ({ searchParams }: Props) => {
  const params = await searchParams

  const [initialDataResult] = await Promise.allSettled([
    fetchReports({
      Page: parsePage(params),
      PageSize: parsePageSize(params),
      SearchTerm: typeof params.SearchTerm === 'string' ? params.SearchTerm : undefined,
      type: typeof params.type === 'string' && params.type !== '' ? Number(params.type) : undefined,
      from: typeof params.from === 'string' ? params.from : undefined,
      to: typeof params.to === 'string' ? params.to : undefined
    })
  ])

  const initialData = initialDataResult.status === 'fulfilled' ? initialDataResult.value : undefined

  if (process.env.NODE_ENV === 'development' && initialDataResult.status === 'rejected') {
    console.warn('[ReportsListPage] Failed to fetch reports:', initialDataResult.reason)
  }

  return <ReportsListView initialData={initialData} />
}

export default ReportsListPage
