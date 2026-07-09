/**
 * NIOSH Lifting Analysis listing page — Server Component.
 *
 * Pre-fetches analyses + all form lookup data (departments, users, sites) SSR
 * so the Add modal opens instantly with no loading spinners.
 *
 * Flow:
 *   Server reads searchParams → fetchNioshAnalyses(params) → initialData
 *   Server fetches lookups in parallel → departments, users, sites
 *   → NioshListTable receives all data as props
 *   → hasHydrated skips the first client fetch
 *   → subsequent filter/page changes run client-side
 */

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import NioshListTable from '@/views/smss/niosh/NioshListTable'
import { fetchNioshAnalyses } from '@/server/queries/nioshQueries'
import { fetchDepartments, fetchUsers, fetchSites } from '@/server/queries/lookupQueries'
import { parsePage, parsePageSize } from '@/lib/pagination'
import type { NioshParams } from '@/server/queries/nioshQueries'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

const NioshPage = async ({ searchParams }: Props) => {
  await checkPagePermission(PERMISSIONS.NIOSH.VIEW)
  // ✅ REQUIRED: await searchParams (Next.js 16 async searchParams)
  const params = await searchParams

  const serverParams: NioshParams = {
    pageNumber: parsePage(params),
    pageSize: parsePageSize(params),
    SearchTerm: typeof params.SearchTerm === 'string' ? params.SearchTerm : undefined,
    riskStatus:
      typeof params.riskStatus === 'string' && params.riskStatus !== ''
        ? String(parseInt(params.riskStatus, 10) + 1)
        : undefined,
    departmentId: typeof params.departmentId === 'string' ? params.departmentId : undefined
  }

  // ✅ REQUIRED: Promise.allSettled — partial failures never break the page
  const [initialDataResult, departmentsResult, usersResult, sitesResult] = await Promise.allSettled([
    fetchNioshAnalyses(serverParams),
    fetchDepartments(),
    fetchUsers(),
    fetchSites()
  ])

  const initialData = initialDataResult.status === 'fulfilled' ? initialDataResult.value : undefined
  const departments = departmentsResult.status === 'fulfilled' ? departmentsResult.value : []
  const users = usersResult.status === 'fulfilled' ? usersResult.value : []
  const sites = sitesResult.status === 'fulfilled' ? sitesResult.value : []

  if (process.env.NODE_ENV === 'development') {
    if (initialDataResult.status === 'rejected')
      console.warn('[NioshPage] Failed to fetch analyses:', initialDataResult.reason)
    if (departmentsResult.status === 'rejected')
      console.warn('[NioshPage] Failed to fetch departments:', departmentsResult.reason)
    if (usersResult.status === 'rejected') console.warn('[NioshPage] Failed to fetch users:', usersResult.reason)
    if (sitesResult.status === 'rejected') console.warn('[NioshPage] Failed to fetch sites:', sitesResult.reason)
  }

  return <NioshListTable initialData={initialData} departments={departments} users={users} sites={sites} />
}

export default NioshPage
