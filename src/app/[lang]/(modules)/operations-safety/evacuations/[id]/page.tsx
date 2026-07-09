/**
 * Evacuation Detail Page — Server Component (SSR entry point)
 *
 * SSR CONTRACT:
 *   1. Fetches evacuation detail + team assignments in parallel
 *   2. Passes as props to EvacuationDetail (client container)
 *   3. Client container refreshes via CSR on lifecycle mutations
 *
 * CACHE TAGS:
 *   - CACHE_TAGS.evacuationById(id)    → invalidated by update/lifecycle actions
 *   - CACHE_TAGS.evacuationAssignments → invalidated by team assignment mutations
 */

import DictionaryProvider from '@/contexts/DictionaryContext'
import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import EvacuationDetail from '@/views/smss/module2/evacuations/detail/EvacuationDetail'
import { fetchEvacuationById, fetchTeamAssignments } from '@/server/queries/evacuationQueries'
import { fetchUsers, fetchSites, fetchDepartments } from '@/server/queries/lookupQueries'
import { getDictionary } from '@/utils/getDictionary'
import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  params: Promise<{ lang: string; id: string }>
}

export default async function EvacuationDetailPage({ params }: Props) {
  const { lang, id } = await params

  await checkPagePermission([PERMISSIONS.EVACUATION.VIEW, PERMISSIONS.EVACUATION.CREATE, PERMISSIONS.EVACUATION.EDIT, PERMISSIONS.EVACUATION.START, PERMISSIONS.EVACUATION.END, PERMISSIONS.EVACUATION.CANCEL])

  const [dictionaryResult, evacuationResult, teamAssignmentsResult, usersResult, sitesResult, departmentsResult] =
    await Promise.allSettled([
      getDictionary(lang as 'ar' | 'en'),
      fetchEvacuationById(id),
      fetchTeamAssignments(),
      fetchUsers(),
      fetchSites(),
      fetchDepartments()
    ])

  const ssrUsers =
    usersResult.status === 'fulfilled'
      ? usersResult.value.map(u => ({
          id: u.id,
          fullName: u.fullName || u.userName || u.id,
          fullNameAr: u.fullNameAr || u.fullName || u.userName || u.id,
          userName: u.userName || u.id
        }))
      : []

  const ssrSites =
    sitesResult.status === 'fulfilled'
      ? sitesResult.value.map(s => ({ id: s.id, name: s.name || s.id, nameAr: s.nameAr || s.name || s.id }))
      : []

  const ssrDepartments =
    departmentsResult.status === 'fulfilled'
      ? departmentsResult.value.map(d => ({ id: d.id, name: d.name || d.id, nameAr: d.nameAr || d.name }))
      : []

  if (process.env.NODE_ENV === 'development') {
    if (evacuationResult.status === 'rejected') {
      console.warn('[EvacuationDetailPage] Failed to fetch evacuation:', evacuationResult.reason)
    }
  }

  // If evacuation fetch failed, we can't render the detail page
  if (evacuationResult.status === 'rejected') {
    return (
      <DictionaryProvider dictionary={dictionaryResult.status === 'fulfilled' ? dictionaryResult.value : ({} as any)}>
        <LocaleProvider locale={lang as 'ar' | 'en'}>
          <div style={{ textAlign: 'center', padding: '4rem' }}>
            <p>Failed to load evacuation. Please try again.</p>
          </div>
        </LocaleProvider>
      </DictionaryProvider>
    )
  }

  return (
    <DictionaryProvider dictionary={dictionaryResult.status === 'fulfilled' ? dictionaryResult.value : ({} as any)}>
      <LocaleProvider locale={lang as 'ar' | 'en'}>
        <EvacuationDetail
          initialEvacuation={evacuationResult.value}
          ssrTeamAssignments={teamAssignmentsResult.status === 'fulfilled' ? teamAssignmentsResult.value : []}
          ssrUsers={ssrUsers}
          ssrSites={ssrSites}
          ssrDepartments={ssrDepartments}
        />
      </LocaleProvider>
    </DictionaryProvider>
  )
}
