/**
 * NIOSH Lifting Analysis listing page — Server Component.
 *
 * Reads searchParams on the server so deep-linked / bookmarked filtered URLs
 * render the correct data on first load with no client-side loading flash.
 *
 * Also pre-fetches form lookup data (departments, users) server-side so the
 * Add modal opens instantly with no loading spinners.
 *
 * Flow:
 *   Server reads searchParams → fetchNioshAnalyses(params) → initialData
 *   Server fetches lookups in parallel → departments, users
 *   → NioshListTable receives all data as props
 *   → hasHydrated skips the first client fetch
 *   → subsequent filter/page changes run client-side
 */

import NioshListTable from '@/views/smss/niosh/NioshListTable'
import { fetchNioshAnalyses } from '@/server/queries/nioshQueries'
import { fetchDepartments, fetchUsers } from '@/server/queries/lookupQueries'
import { parsePage, parsePageSize } from '@/lib/pagination'
import type { NioshParams } from '@/server/queries/nioshQueries'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

const NioshPage = async ({ searchParams }: Props) => {
  // ✅ REQUIRED: await searchParams (Next.js 16 async searchParams)
  const params = await searchParams

  const serverParams: NioshParams = {
    Page: parsePage(params),
    PageSize: parsePageSize(params),
    SearchTerm: typeof params.SearchTerm === 'string' ? params.SearchTerm : undefined,
    riskLevel:
      typeof params.riskLevel === 'string' && params.riskLevel !== '' ? parseInt(params.riskLevel, 10) : undefined,
    departmentId: typeof params.departmentId === 'string' ? params.departmentId : undefined
  }

  // ✅ REQUIRED: Promise.allSettled — partial failures never break the page
  const [initialDataResult, departmentsResult, usersResult] = await Promise.allSettled([
    fetchNioshAnalyses(serverParams),
    fetchDepartments(),
    fetchUsers()
  ])

  // Extract values — failed fetches fall back to safe defaults
  const initialData = initialDataResult.status === 'fulfilled' ? initialDataResult.value : undefined
  const departments = departmentsResult.status === 'fulfilled' ? departmentsResult.value : []
  const users = usersResult.status === 'fulfilled' ? usersResult.value : []

  // Log any failed fetches in development
  if (process.env.NODE_ENV === 'development') {
    if (initialDataResult.status === 'rejected') {
      console.warn('[NioshPage] Failed to fetch analyses:', initialDataResult.reason)
    }
    if (departmentsResult.status === 'rejected') {
      console.warn('[NioshPage] Failed to fetch departments:', departmentsResult.reason)
    }
    if (usersResult.status === 'rejected') {
      console.warn('[NioshPage] Failed to fetch users:', usersResult.reason)
    }
  }

  return <NioshListTable initialData={initialData} departments={departments} users={users} />
}

export default NioshPage
