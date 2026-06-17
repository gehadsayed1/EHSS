/**
 * Team Assignments Admin Page — Server Component (SSR entry point)
 *
 * SSR CONTRACT:
 *   1. Fetches team assignments + users in parallel via Promise.allSettled
 *   2. Passes as props to TeamAssignmentsTable (client container)
 *
 * CACHE TAGS:
 *   - CACHE_TAGS.evacuationAssignments → invalidated by create/patch/delete actions
 *   - CACHE_TAGS.users                 → invalidated by user mutations
 */

import DictionaryProvider from '@/contexts/DictionaryContext'
import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import TeamAssignmentsTable from '@/views/smss/evacuation/team-assignments/TeamAssignmentsTable'
import { fetchTeamAssignments } from '@/server/queries/evacuationQueries'
import { fetchUsers } from '@/server/queries/lookupQueries'
import { getDictionary } from '@/utils/getDictionary'

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  params: Promise<{ lang: string }>
}

export default async function TeamAssignmentsPage({ params }: Props) {
  const { lang } = await params

  await checkPagePermission(PERMISSIONS.EVACUATION.VIEW)

  const [dictionaryResult, assignmentsResult, usersResult] = await Promise.allSettled([
    getDictionary(lang as 'ar' | 'en'),
    fetchTeamAssignments(),
    fetchUsers()
  ])

  const initialAssignments = assignmentsResult.status === 'fulfilled' ? assignmentsResult.value : []

  const users =
    usersResult.status === 'fulfilled'
      ? usersResult.value.map(u => ({ id: u.id, name: u.fullName || u.userName || u.id }))
      : []

  if (process.env.NODE_ENV === 'development') {
    if (assignmentsResult.status === 'rejected') {
      console.warn('[TeamAssignmentsPage] Failed to fetch assignments:', assignmentsResult.reason)
    }
  }

  return (
    <DictionaryProvider dictionary={dictionaryResult.status === 'fulfilled' ? dictionaryResult.value : ({} as any)}>
      <LocaleProvider locale={lang as 'ar' | 'en'}>
        <TeamAssignmentsTable initialAssignments={initialAssignments} ssrUsers={users} />
      </LocaleProvider>
    </DictionaryProvider>
  )
}
