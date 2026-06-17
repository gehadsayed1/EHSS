/**
 * Report KPIs — SSR entry point.
 */

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

import { parsePage, parsePageSize } from '@/lib/pagination'
import { fetchKpis } from '@/server/queries/reportQueries'
import ReportKpisView from '@/views/smss/reports/ReportKpisView'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

const ReportKpisPage = async ({ searchParams }: Props) => {
  await checkPagePermission(PERMISSIONS.REPORTS.VIEW)
  const params = await searchParams

  const [initialDataResult] = await Promise.allSettled([
    fetchKpis({
      Page: parsePage(params),
      PageSize: parsePageSize(params),
      SearchTerm: typeof params.SearchTerm === 'string' ? params.SearchTerm : undefined,
      isActive: typeof params.isActive === 'string' && params.isActive !== '' ? params.isActive === 'true' : undefined,
      category: typeof params.category === 'string' && params.category !== '' ? Number(params.category) : undefined
    })
  ])

  const initialData = initialDataResult.status === 'fulfilled' ? initialDataResult.value : undefined

  if (process.env.NODE_ENV === 'development' && initialDataResult.status === 'rejected') {
    console.warn('[ReportKpisPage] Failed to fetch KPIs:', initialDataResult.reason)
  }

  return <ReportKpisView initialData={initialData} />
}

export default ReportKpisPage
