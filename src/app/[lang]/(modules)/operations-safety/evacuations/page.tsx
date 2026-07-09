/**
 * Evacuations List Page — Server Component (SSR entry point)
 *
 * SSR CONTRACT:
 *   1. Server reads searchParams → builds query params
 *   2. fetchEvacuations + fetchTeamAssignments run in parallel via Promise.allSettled
 *   3. Results passed as props to EvacuationsList (client container)
 *   4. Client container seeds state from SSR props (hasHydratedRef pattern)
 *
 * CACHE TAGS:
 *   - CACHE_TAGS.evacuations         → invalidated by create/delete/lifecycle actions
 *   - CACHE_TAGS.evacuationAssignments → invalidated by team assignment mutations
 */

import DictionaryProvider from '@/contexts/DictionaryContext'
import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import EvacuationsList from '@/views/smss/module2/evacuations/list/EvacuationsList'
import {
  fetchEvacuations,
  fetchTeamAssignments,
  fetchActiveEvacuationTemplates
} from '@/server/queries/evacuationQueries'
import { fetchUsers, fetchSites, fetchDepartments } from '@/server/queries/lookupQueries'
import { parsePage, parsePageSize } from '@/lib/pagination'
import { getDictionary } from '@/utils/getDictionary'
import type { EvacuationQueryParams } from '@/server/queries/evacuationQueries'
import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { redirectActionOnlyUser } from '@/features/permissions/utils/redirectActionOnlyUser'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
  params: Promise<{ lang: string }>
}

export default async function EvacuationsPage({ searchParams, params }: Props) {
  await redirectActionOnlyUser('Evacuation', [13], (await params).lang)
  
  const sp = await searchParams
  const { lang } = await params

  await checkPagePermission(PERMISSIONS.EVACUATION.VIEW)

  const queryParams: EvacuationQueryParams = {
    Page: parsePage(sp),
    PageSize: parsePageSize(sp),

    // Only pass numeric values when the param is a non-empty string
    status: typeof sp.status === 'string' && sp.status !== '' ? Number(sp.status) : undefined,
    type: typeof sp.type === 'string' && sp.type !== '' ? Number(sp.type) : undefined,
    from: typeof sp.from === 'string' && sp.from !== '' ? sp.from : undefined,
    to: typeof sp.to === 'string' && sp.to !== '' ? sp.to : undefined,
    search: typeof sp.search === 'string' && sp.search !== '' ? sp.search : undefined
  }

  const [
    dictionaryResult,
    evacuationsResult,
    teamAssignmentsResult,
    usersResult,
    sitesResult,
    departmentsResult,
    templatesResult
  ] = await Promise.allSettled([
    getDictionary(lang as 'ar' | 'en'),
    fetchEvacuations(queryParams),
    fetchTeamAssignments(),
    fetchUsers(),
    fetchSites(),
    fetchDepartments(),
    fetchActiveEvacuationTemplates()
  ])

  const initialEvacuations = evacuationsResult.status === 'fulfilled' ? evacuationsResult.value : undefined
  const initialTeamAssignments = teamAssignmentsResult.status === 'fulfilled' ? teamAssignmentsResult.value : []

  const initialUsers =
    usersResult.status === 'fulfilled'
      ? usersResult.value.map(u => ({
          id: u.id,
          fullName: u.fullName || u.userName || u.id,
          fullNameAr: u.fullNameAr || u.fullName || u.userName || u.id,
          userName: u.userName || u.id
        }))
      : []

  const initialSites =
    sitesResult.status === 'fulfilled'
      ? sitesResult.value.map(s => ({ id: s.id, name: s.name || s.id, nameAr: s.nameAr || s.name || s.id }))
      : []

  const initialDepartments =
    departmentsResult.status === 'fulfilled'
      ? departmentsResult.value.map(d => ({ id: d.id, name: d.name || d.id, nameAr: d.nameAr || d.name }))
      : []

  const initialTemplates = templatesResult.status === 'fulfilled' ? templatesResult.value : []

  if (process.env.NODE_ENV === 'development') {
    if (evacuationsResult.status === 'rejected') {
      console.warn('[EvacuationsPage] Failed to fetch evacuations:', evacuationsResult.reason)
    }

    if (teamAssignmentsResult.status === 'rejected') {
      console.warn('[EvacuationsPage] Failed to fetch team assignments:', teamAssignmentsResult.reason)
    }

    if (usersResult.status === 'rejected') {
      console.warn('[EvacuationsPage] Failed to fetch users:', usersResult.reason)
    }
  }

  return (
    <DictionaryProvider dictionary={dictionaryResult.status === 'fulfilled' ? dictionaryResult.value : ({} as any)}>
      <LocaleProvider locale={lang as 'ar' | 'en'}>
        <EvacuationsList
          initialEvacuations={initialEvacuations}
          initialTeamAssignments={initialTeamAssignments}
          initialUsers={initialUsers}
          initialSites={initialSites}
          initialDepartments={initialDepartments}
          initialTemplates={initialTemplates}
        />
      </LocaleProvider>
    </DictionaryProvider>
  )
}
