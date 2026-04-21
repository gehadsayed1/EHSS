/**
 * Controls Management page — Server Component.
 *
 * Fetches the first page of controls server-side (fan-out strategy via controlQueries).
 * ControlsListTable receives initialData and skips its own first fetch.
 * All subsequent filter/pagination interactions remain fully client-side.
 *
 * searchParams is typed as Promise<...> per Next.js 15+ requirement.
 * Falls back gracefully if the server fetch fails.
 */

import ControlsListTable from '@/views/smss/module6/controls/ControlsListTable'
import { fetchControls } from '@/server/queries/controlQueries'
import { parsePage, parsePageSize } from '@/lib/pagination'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

const ControlsManagementPage = async ({ searchParams }: Props) => {
  const params = await searchParams

  const initialData = await fetchControls({
    Page: parsePage(params),
    PageSize: parsePageSize(params),
    SearchTerm: typeof params.SearchTerm === 'string' ? params.SearchTerm : undefined,
    controlType: typeof params.controlType === 'string' ? Number(params.controlType) : undefined,
    verificationStatus: typeof params.verificationStatus === 'string' ? Number(params.verificationStatus) : undefined,
    responsibleUserId: typeof params.responsibleUserId === 'string' ? params.responsibleUserId : undefined
  }).catch(() => undefined)

  return <ControlsListTable initialData={initialData} />
}

export default ControlsManagementPage
