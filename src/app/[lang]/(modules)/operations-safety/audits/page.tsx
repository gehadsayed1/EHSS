import AuditsListTable from '@/views/smss/module2/audits/AuditsListTable'
import { fetchAudits, fetchAuditors, fetchAuditTemplates } from '@/server/queries/auditQueries'
import { fetchDepartments } from '@/server/queries/lookupQueries'
import { parsePage, parsePageSize } from '@/lib/pagination'
import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import type { AuditsParams } from '@/server/queries/auditQueries'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
  params: Promise<{ lang: string }>
}

const AuditsPage = async ({ searchParams, params }: Props) => {
  const searchParamsResolved = await searchParams
  const { lang } = await params

  const serverParams: AuditsParams = {
    Page: parsePage(searchParamsResolved),
    PageSize: parsePageSize(searchParamsResolved),
    SearchTerm: typeof searchParamsResolved.SearchTerm === 'string' ? searchParamsResolved.SearchTerm : undefined,
    status: typeof searchParamsResolved.status === 'string' ? searchParamsResolved.status : undefined,
    executorId: typeof searchParamsResolved.auditorId === 'string' ? searchParamsResolved.auditorId : undefined,
    from: typeof searchParamsResolved.from === 'string' ? searchParamsResolved.from : undefined,
    to: typeof searchParamsResolved.to === 'string' ? searchParamsResolved.to : undefined
  }

  const [initialDataResult, auditorsResult, departmentsResult, templatesResult] = await Promise.allSettled([
    fetchAudits(serverParams),
    fetchAuditors(),
    fetchDepartments(),
    fetchAuditTemplates({ Page: 1, PageSize: 500 }) // Fetching all templates for the dropdown
  ])

  const initialData = initialDataResult.status === 'fulfilled' ? initialDataResult.value : undefined
  const auditors = auditorsResult.status === 'fulfilled' ? auditorsResult.value : []
  const departments = departmentsResult.status === 'fulfilled' ? departmentsResult.value : []
  const templatesData = templatesResult.status === 'fulfilled' ? templatesResult.value : undefined
  const templates = templatesData?.items ?? []

  return (
    <LocaleProvider locale={lang as 'ar' | 'en'}>
      <AuditsListTable 
        initialData={initialData}
        auditors={auditors}
        departments={departments}
        templates={templates}
      />
    </LocaleProvider>
  )
}

export default AuditsPage
