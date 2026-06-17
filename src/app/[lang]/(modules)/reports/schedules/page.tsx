/**
 * Report Schedules — SSR entry point.
 */

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

import { parsePage, parsePageSize } from '@/lib/pagination'
import { fetchSchedules } from '@/server/queries/reportQueries'
import ReportSchedulesView from '@/views/smss/reports/ReportSchedulesView'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

const ReportSchedulesPage = async ({ searchParams }: Props) => {
  await checkPagePermission(PERMISSIONS.REPORTS.VIEW)
  const params = await searchParams

  const [initialDataResult] = await Promise.allSettled([
    fetchSchedules({
      Page: parsePage(params),
      PageSize: parsePageSize(params),
      SearchTerm: typeof params.SearchTerm === 'string' ? params.SearchTerm : undefined,
      status: typeof params.status === 'string' && params.status !== '' ? Number(params.status) : undefined
    })
  ])

  const initialData = initialDataResult.status === 'fulfilled' ? initialDataResult.value : undefined

  if (process.env.NODE_ENV === 'development' && initialDataResult.status === 'rejected') {
    console.warn('[ReportSchedulesPage] Failed to fetch schedules:', initialDataResult.reason)
  }

  return <ReportSchedulesView initialData={initialData} />
}

export default ReportSchedulesPage
