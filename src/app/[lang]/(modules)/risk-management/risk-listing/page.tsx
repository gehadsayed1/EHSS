/**
 * Risk Register listing page — Server Component.
 *
 * Reads searchParams on the server so deep-linked / bookmarked filtered URLs
 * render the correct data on first load (no client-side snap).
 *
 * Flow:
 *   Server reads searchParams → fetchRisks(params) → initialData
 *   → RiskList → RiskListTable seeds state from initialData
 *   → hasHydrated skips the first client fetch
 *   → subsequent filter/page changes run client-side as before
 *
 * Falls back gracefully if the server fetch fails — RiskListTable
 * will run its own client-side fetch on mount.
 */

import RiskList from '@/views/smss/module6/list'
import { fetchRisks } from '@/server/queries/riskQueries'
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

  let initialData

  try {
    initialData = await fetchRisks(serverParams)
  } catch (err) {
    console.error('[RiskRegisterPage] Server-side prefetch failed:', err)
  }

  return <RiskList initialData={initialData} />
}

export default RiskRegisterPage
