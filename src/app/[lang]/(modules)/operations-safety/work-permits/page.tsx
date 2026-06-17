import DictionaryProvider from '@/contexts/DictionaryContext'
import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import WorkPermitsList from '@/views/smss/module2/work-permits/list/WorkPermitsList'
import { fetchWorkPermits, fetchWorkPermitTemplates } from '@/server/queries/workPermitsQueries'
import { fetchUsers, fetchSites, fetchDepartments, fetchSafetyOfficerUsers, fetchSafetyManagerUsers } from '@/server/queries/lookupQueries'
import { parsePage, parsePageSize } from '@/lib/pagination'
import { getDictionary } from '@/utils/getDictionary'
import type { WorkPermitParams } from '@/server/queries/workPermitsQueries'
import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
  params: Promise<{ lang: string }>
}

export default async function WorkPermitsPage({ searchParams, params }: Props) {
  const sp = await searchParams
  const { lang } = await params

  await checkPagePermission(PERMISSIONS.PERMITS.VIEW)

  const queryParams: WorkPermitParams = {
    Page: parsePage(sp),
    PageSize: parsePageSize(sp),
    SearchTerm: typeof sp.SearchTerm === 'string' ? sp.SearchTerm : undefined,
    status: typeof sp.status === 'string' ? sp.status : undefined,
    executorId: typeof sp.executorId === 'string' ? sp.executorId : undefined,
    from: typeof sp.from === 'string' ? sp.from : undefined,
    to: typeof sp.to === 'string' ? sp.to : undefined
  }

  const [dictionaryResult, permitsResult, templatesResult, usersResult, sitesResult, departmentsResult, safetyOfficerResult, safetyManagerResult] = await Promise.allSettled([
    getDictionary(lang as 'ar' | 'en'),
    fetchWorkPermits(queryParams),
    fetchWorkPermitTemplates(),
    fetchUsers(),
    fetchSites(),
    fetchDepartments(),
    fetchSafetyOfficerUsers(),
    fetchSafetyManagerUsers()
  ])

  const initialPermits = permitsResult.status === 'fulfilled' ? permitsResult.value : undefined
  const initialTemplates = templatesResult.status === 'fulfilled' ? templatesResult.value : []

  return (
    <DictionaryProvider dictionary={dictionaryResult.status === 'fulfilled' ? dictionaryResult.value : ({} as any)}>
      <LocaleProvider locale={lang as 'ar' | 'en'}>
        <WorkPermitsList
          initialPermits={initialPermits}
          initialTemplates={initialTemplates}
          ssrUsers={usersResult.status === 'fulfilled' ? usersResult.value : []}
          ssrSites={sitesResult.status === 'fulfilled' ? sitesResult.value : []}
          ssrDepartments={departmentsResult.status === 'fulfilled' ? departmentsResult.value : []}
          ssrSafetyOfficerUsers={safetyOfficerResult.status === 'fulfilled' ? safetyOfficerResult.value : []}
          ssrSafetyManagerUsers={safetyManagerResult.status === 'fulfilled' ? safetyManagerResult.value : []}
        />
      </LocaleProvider>
    </DictionaryProvider>
  )
}
