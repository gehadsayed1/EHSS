/**
 * Controls Management page — Server Component.
 *
 * Fetches the first page of controls server-side (fan-out strategy via controlQueries).
 * ControlsListTable receives initialData and skips its own first fetch.
 * All subsequent filter/pagination interactions remain fully client-side.
 *
 * Falls back gracefully if the server fetch fails.
 */

import ControlsListTable from '@/views/smss/module6/controls/ControlsListTable'
import { fetchControls } from '@/server/queries/controlQueries'

interface PageProps {
  searchParams: {
    page?: string
    pageSize?: string
    SearchTerm?: string
    controlType?: string
    verificationStatus?: string
    responsibleUserId?: string
  }
}

const ControlsManagementPage = async ({ searchParams }: PageProps) => {
  const initialData = await fetchControls({
    Page: Number(searchParams.page ?? 1),
    PageSize: Number(searchParams.pageSize ?? 10),
    SearchTerm: searchParams.SearchTerm || undefined,
    controlType: searchParams.controlType !== undefined ? Number(searchParams.controlType) : undefined,
    verificationStatus:
      searchParams.verificationStatus !== undefined ? Number(searchParams.verificationStatus) : undefined,
    responsibleUserId: searchParams.responsibleUserId || undefined
  }).catch(() => undefined)

  return <ControlsListTable initialData={initialData} />
}

export default ControlsManagementPage
