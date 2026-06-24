/**
 * Inspections listing page — Server Component.
 *
 * Matches Risk module SSR pattern exactly:
 * - Server reads searchParams → fetchInspections(params) → initialData
 * - Server fetches inspectors in parallel → inspectors lookup
 * - → InspectionsListTable receives all data as props
 * - → hasHydratedRef skips the first client fetch
 * - → subsequent filter/page changes run client-side
 */

import InspectionsListTable from '@/views/smss/module2/inspections/InspectionsListTable'
import { fetchInspections, fetchInspectors } from '@/server/queries/inspectionQueries'
import type { InspectionListResponse, InspectionsParams } from '@/server/queries/inspectionQueries'
import { parsePage, parsePageSize } from '@/lib/pagination'
import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
  params: Promise<{ lang: string }>
}

const InspectionsPage = async ({ searchParams, params }: Props) => {
  const searchParamsResolved = await searchParams
  const { lang } = await params

  await checkPagePermission(PERMISSIONS.INSPECTIONS.VIEW)

  const serverParams: InspectionsParams = {
    Page: parsePage(searchParamsResolved),
    PageSize: parsePageSize(searchParamsResolved),
    SearchTerm: typeof searchParamsResolved.SearchTerm === 'string' ? searchParamsResolved.SearchTerm : undefined,
    status: typeof searchParamsResolved.status === 'string' ? searchParamsResolved.status : undefined,
    inspectorId: typeof searchParamsResolved.inspectorId === 'string' ? searchParamsResolved.inspectorId : undefined,
    from: typeof searchParamsResolved.from === 'string' ? searchParamsResolved.from : undefined,
    to: typeof searchParamsResolved.to === 'string' ? searchParamsResolved.to : undefined
  }

  const [initialDataResult, inspectorsResult] = await Promise.allSettled([
    fetchInspections(serverParams),
    fetchInspectors()
  ])

  const initialData = initialDataResult.status === 'fulfilled' ? initialDataResult.value : undefined
  const inspectors = inspectorsResult.status === 'fulfilled' ? inspectorsResult.value : []

  return (
    <LocaleProvider locale={lang as 'ar' | 'en'}>
      <InspectionsListTable 
        initialData={initialData}
        inspectors={inspectors}
      />
    </LocaleProvider>
  )
}

export default InspectionsPage
