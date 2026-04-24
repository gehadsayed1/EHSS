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
  const params = await searchParams

  const serverParams: RiskParams = {
    Page: parsePage(params),
    PageSize: parsePageSize(params),
    SearchTerm: typeof params.SearchTerm === 'string' ? params.SearchTerm : undefined,
    status:
      typeof params.status === 'string' && params.status !== ''
        ? (STATUS_MAP[params.status] ?? params.status)
        : undefined,
    departmentId: typeof params.departmentId === 'string' ? params.departmentId : undefined
  }

  // Fetch risks + all form lookups in parallel — none block each other
  const [initialData, departments, users, sites, activities] = await Promise.all([
    fetchRisks(serverParams).catch(() => undefined),
    fetchDepartments(),
    fetchUsers(),
    fetchSites(),
    fetchActivities()
  ])
  
  
  return (
    <RiskList initialData={initialData} departments={departments} users={users} sites={sites} activities={activities} />
  )
}

export default RiskRegisterPage
