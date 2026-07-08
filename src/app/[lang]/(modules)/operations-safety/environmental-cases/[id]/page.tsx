/**
 * Environmental Case Detail Page — Server Component (SSR entry point)
 *
 * SSR CONTRACT:
 *   1. Server fetches full CaseDetailType by ID (includes requirements[])
 *   2. Users + departments fetched for the assign-requirement dropdowns
 *   3. Full case + lookups passed as props to EnvironmentalCaseDetail (client shell)
 *   4. Client shell NEVER re-fetches the case on mount
 *   5. Silent refresh only after mutations (getCaseById client-side)
 *
 * CACHE TAGS:
 *   - CACHE_TAGS.envCaseById(id) → invalidated by update/close/requirement actions
 *   - CACHE_TAGS.users           → invalidated by user mutations
 *   - CACHE_TAGS.departments     → invalidated by department mutations
 */

import DictionaryProvider from '@/contexts/DictionaryContext'
import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import EnvironmentalCaseDetail from '@/views/smss/module2/environmental-cases/detail/EnvironmentalCaseDetail'
import { fetchEnvironmentalCaseById } from '@/server/queries/environmentalQueries'
import { fetchUsers, fetchDepartments } from '@/server/queries/lookupQueries'
import { getDictionary } from '@/utils/getDictionary'
import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  params: Promise<{ lang: string; id: string }>
}

export default async function EnvironmentalCaseDetailPage({ params }: Props) {
  const { lang, id } = await params

  await checkPagePermission([PERMISSIONS.ENVIRONMENTAL.VIEW, PERMISSIONS.ENVIRONMENTAL.CREATE, PERMISSIONS.ENVIRONMENTAL.EDIT, PERMISSIONS.ENVIRONMENTAL.CLOSE])

  const [dictionary, caseData, usersResult, departmentsResult] = await Promise.allSettled([
    getDictionary(lang as 'ar' | 'en'),
    fetchEnvironmentalCaseById(id),
    fetchUsers(),
    fetchDepartments()
  ])

  // If case fetch fails, surface a clean error rather than crashing
  if (caseData.status === 'rejected') {
    return (
      <LocaleProvider locale={lang as 'ar' | 'en'}>
        <div style={{ padding: 32, textAlign: 'center' }}>
          <p>{lang === 'ar' ? 'تعذر تحميل بيانات الحالة' : 'Failed to load case data'}</p>
        </div>
      </LocaleProvider>
    )
  }

  const ssrUsers = usersResult.status === 'fulfilled' ? usersResult.value : []
  const ssrDepartments = departmentsResult.status === 'fulfilled' ? departmentsResult.value : []

  return (
    <DictionaryProvider dictionary={dictionary.status === 'fulfilled' ? dictionary.value : ({} as any)}>
      <LocaleProvider locale={lang as 'ar' | 'en'}>
        <EnvironmentalCaseDetail initialCase={caseData.value} ssrUsers={ssrUsers} ssrDepartments={ssrDepartments} />
      </LocaleProvider>
    </DictionaryProvider>
  )
}
