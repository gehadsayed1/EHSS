/**
 * Report Templates — SSR entry point.
 */

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

import { parsePage, parsePageSize } from '@/lib/pagination'
import { fetchTemplates } from '@/server/queries/reportQueries'
import ReportTemplatesView from '@/views/smss/reports/ReportTemplatesView'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

const ReportTemplatesPage = async ({ searchParams }: Props) => {
  await checkPagePermission(PERMISSIONS.REPORTS.VIEW)
  const params = await searchParams

  const [initialDataResult] = await Promise.allSettled([
    fetchTemplates({
      Page: parsePage(params),
      PageSize: parsePageSize(params),
      SearchTerm: typeof params.SearchTerm === 'string' ? params.SearchTerm : undefined,
      isActive: typeof params.isActive === 'string' && params.isActive !== '' ? params.isActive === 'true' : undefined
    })
  ])

  const initialData = initialDataResult.status === 'fulfilled' ? initialDataResult.value : undefined

  if (process.env.NODE_ENV === 'development' && initialDataResult.status === 'rejected') {
    console.warn('[ReportTemplatesPage] Failed to fetch templates:', initialDataResult.reason)
  }

  return <ReportTemplatesView initialData={initialData} />
}

export default ReportTemplatesPage
