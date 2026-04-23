/**
 * Controls Management page — Server Component.
 *
 * Fetches the first page of controls + form lookup data (users, departments)
 * server-side so the table renders with data and the modal opens instantly.
 */

import ControlsListTable from '@/views/smss/module6/controls/ControlsListTable'
import { fetchControls } from '@/server/queries/controlQueries'
import { fetchUsers, fetchDepartments } from '@/server/queries/lookupQueries'
import { parsePage, parsePageSize } from '@/lib/pagination'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

const ControlsManagementPage = async ({ searchParams }: Props) => {
  const params = await searchParams

  const [initialData, users, departments] = await Promise.all([
    fetchControls({
      Page: parsePage(params),
      PageSize: parsePageSize(params),
      SearchTerm: typeof params.SearchTerm === 'string' ? params.SearchTerm : undefined,
      controlType: typeof params.controlType === 'string' ? Number(params.controlType) : undefined,
      verificationStatus: typeof params.verificationStatus === 'string' ? Number(params.verificationStatus) : undefined,
      responsibleUserId: typeof params.responsibleUserId === 'string' ? params.responsibleUserId : undefined,
      responsibleDepartmentId:
        typeof params.responsibleDepartmentId === 'string' ? params.responsibleDepartmentId : undefined
    }).catch(() => undefined),
    fetchUsers(),
    fetchDepartments()
  ])

  return <ControlsListTable initialData={initialData} users={users} departments={departments} />
}

export default ControlsManagementPage
