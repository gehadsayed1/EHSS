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
import { fetchDepartments } from '@/server/queries/lookupQueries'
import { getInspectionTemplates } from '@/services/operations-safety-services/inspections'
import type { InspectionListResponse, InspectionsParams } from '@/server/queries/inspectionQueries'
import type { Department } from '@/server/queries/lookupQueries'
import type { InspectionTemplateType } from '@/services/operations-safety-services/inspections'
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

  // Fetch inspections + inspectors + departments + templates in parallel with error handling
  const [initialDataResult, inspectorsResult, departmentsResult, templatesResult] = await Promise.allSettled([
    fetchInspections(serverParams),
    fetchInspectors(),
    fetchDepartments(),
    getInspectionTemplates()
  ])

  const initialData = initialDataResult.status === 'fulfilled' ? initialDataResult.value : undefined
  const inspectors = inspectorsResult.status === 'fulfilled' ? inspectorsResult.value : []
  const departments = departmentsResult.status === 'fulfilled' ? departmentsResult.value : []
  const templates = templatesResult.status === 'fulfilled' ? templatesResult.value : []

  
  // Log failed fetches in development
  if (process.env.NODE_ENV === 'development') {
    if (initialDataResult.status === 'rejected') {
      console.warn('Failed to fetch initialData:', initialDataResult.reason)
    }

    if (inspectorsResult.status === 'rejected') {
      console.warn('Failed to fetch inspectors:', inspectorsResult.reason)
    }

    if (departmentsResult.status === 'rejected') {
      console.warn('Failed to fetch departments:', departmentsResult.reason)
    }

    if (templatesResult.status === 'rejected') {
      console.warn('Failed to fetch templates:', templatesResult.reason)
    }
  }

  return (
    <LocaleProvider locale={lang as 'ar' | 'en'}>
      <InspectionsListTable 
        initialData={initialData}
        inspectors={inspectors}
        departments={departments}
        templates={templates}
      />
    </LocaleProvider>
  )
}

export default InspectionsPage
