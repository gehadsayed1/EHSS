/**
 * Risk Register listing page — Server Component.
 *
 * Reads searchParams on the server so deep-linked / bookmarked filtered URLs
 * render the correct data on first load (no client-side snap).
 *
 * Also pre-fetches all form lookup data (departments, users, sites, activities)
 * server-side so the Add/Edit modal opens instantly with no loading spinners.
 *
 * Flow:
 *   Server reads searchParams → fetchRisks(params) → initialData
 *   Server fetches lookups in parallel → departments, users, sites, activities
 *   → RiskList receives all data as props
 *   → RiskListTable seeds state from initialData, passes lookups to AddRiskModal
 *   → hasHydrated skips the first client fetch
 *   → subsequent filter/page changes run client-side as before
 */

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

import RiskList from '@/views/smss/module6/list'
import { fetchRisks } from '@/server/queries/riskQueries'
import { fetchDepartments, fetchUsers, fetchSites, fetchActivities } from '@/server/queries/lookupQueries'
import type { RiskParams } from '@/server/queries/riskQueries'
import { parsePage, parsePageSize } from '@/lib/pagination'

const STATUS_MAP: Record<string, string> = {
  '0': 'open',
  '1': 'inprogress',
  '2': 'monitored',
  '3': 'closed'
}

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

const RiskRegisterPage = async ({ searchParams }: Props) => {
  await checkPagePermission(PERMISSIONS.RISKS.VIEW)
  const params = await searchParams

  const serverParams: RiskParams = {
    Page: parsePage(params),
    PageSize: parsePageSize(params),
    SearchTerm: typeof params.SearchTerm === 'string' ? params.SearchTerm : undefined,
    status:
      typeof params.status === 'string' && params.status !== ''
        ? (STATUS_MAP[params.status] ?? params.status)
        : undefined,
    departmentId: typeof params.departmentId === 'string' ? params.departmentId : undefined,
    isChemical: typeof params.isChemical === 'string' && params.isChemical !== '' ? params.isChemical === 'true' : undefined
  }

  // Fetch risks + all form lookups in parallel with better error handling
  const [initialDataResult, departmentsResult, usersResult, sitesResult, activitiesResult] = await Promise.allSettled([
    fetchRisks(serverParams),
    fetchDepartments(),
    fetchUsers(),
    fetchSites(),
    fetchActivities()
  ])

  // Extract values from Promise.allSettled results with proper typing
  const initialData = initialDataResult.status === 'fulfilled' ? initialDataResult.value : undefined
  const departments = departmentsResult.status === 'fulfilled' ? departmentsResult.value : []
  const users = usersResult.status === 'fulfilled' ? usersResult.value : []
  const sites = sitesResult.status === 'fulfilled' ? sitesResult.value : []
  const activities = activitiesResult.status === 'fulfilled' ? activitiesResult.value : []

  // Log any failed fetches in development
  if (process.env.NODE_ENV === 'development') {
    if (initialDataResult.status === 'rejected') {
      console.warn('Failed to fetch initialData:', initialDataResult.reason)
    }

    if (departmentsResult.status === 'rejected') {
      console.warn('Failed to fetch departments:', departmentsResult.reason)
    }

    if (usersResult.status === 'rejected') {
      console.warn('Failed to fetch users:', usersResult.reason)
    }

    if (sitesResult.status === 'rejected') {
      console.warn('Failed to fetch sites:', sitesResult.reason)
    }

    if (activitiesResult.status === 'rejected') {
      console.warn('Failed to fetch activities:', activitiesResult.reason)
    }
  }

  return (
    <RiskList initialData={initialData} departments={departments} users={users} sites={sites} activities={activities} />
  )
}

export default RiskRegisterPage
