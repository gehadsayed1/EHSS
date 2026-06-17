import DictionaryProvider from '@/contexts/DictionaryContext'
import ObservationList from '@/views/smss/observation/list/ObservationList'
import { fetchObservationsPaged } from '@/server/queries/observationQueries'
import { fetchDepartments, fetchSites, fetchUsers } from '@/server/queries/lookupQueries'
import { parsePage, parsePageSize } from '@/lib/pagination'
import { getDictionary } from '@/utils/getDictionary'
import type { ObservationParams } from '@/server/queries/observationQueries'

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
  params: Promise<{ lang: string }>
}

export default async function ObservationListPage({ searchParams, params }: Props) {
  const sp = await searchParams
  const { lang } = await params

  await checkPagePermission(PERMISSIONS.OBSERVATIONS.VIEW)

  const queryParams: ObservationParams = {
    Page: parsePage(sp),
    PageSize: parsePageSize(sp),
    SearchTerm: typeof sp.SearchTerm === 'string' ? sp.SearchTerm : undefined,
    status: typeof sp.status === 'string' ? sp.status : undefined,
    type: typeof sp.type === 'string' ? sp.type : undefined,
    assignedToId: typeof sp.assignedToId === 'string' ? sp.assignedToId : undefined,
    from: typeof sp.from === 'string' ? sp.from : undefined,
    to: typeof sp.to === 'string' ? sp.to : undefined
  }

  const [dictionaryResult, observationsResult, departmentsResult, sitesResult, usersResult] = await Promise.allSettled([
    getDictionary(lang as 'ar' | 'en'),
    fetchObservationsPaged(queryParams),
    fetchDepartments(),
    fetchSites(),
    fetchUsers()
  ])

  const initialObservations = observationsResult.status === 'fulfilled' ? observationsResult.value : undefined

  return (
    <DictionaryProvider dictionary={dictionaryResult.status === 'fulfilled' ? dictionaryResult.value : ({} as any)}>
      <ObservationList
        initialObservations={initialObservations}
        ssrDepartments={departmentsResult.status === 'fulfilled' ? departmentsResult.value : []}
        ssrSites={sitesResult.status === 'fulfilled' ? sitesResult.value : []}
        ssrUsers={usersResult.status === 'fulfilled' ? usersResult.value : []}
      />
    </DictionaryProvider>
  )
}
