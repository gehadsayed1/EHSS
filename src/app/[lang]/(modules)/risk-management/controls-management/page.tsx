import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

import ControlsListTable from '@/views/smss/module6/controls/ControlsListTable'
import { fetchControls } from '@/server/queries/controlQueries'
import { fetchUsers, fetchDepartments } from '@/server/queries/lookupQueries'
import { parsePage, parsePageSize } from '@/lib/pagination'
import { normalizeLocale } from '@/lib/locale'

type Props = {
  params: Promise<{ lang: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function ControlsManagementPage({
  params,
  searchParams
}: Props) {
  // SSR pages independently compute same normalized value for server logic consistency
  const { lang } = await params

  await checkPagePermission(PERMISSIONS.CONTROLS.VIEW)

  const locale = normalizeLocale(lang)

  console.log('[SSR] locale:', locale)

  const resolvedSearchParams = await searchParams

  const [initialData, users, departments] = await Promise.all([
    fetchControls({
      Page: parsePage(resolvedSearchParams),
      PageSize: parsePageSize(resolvedSearchParams),
      SearchTerm: typeof resolvedSearchParams.SearchTerm === 'string' ? resolvedSearchParams.SearchTerm : undefined,
      controlType: typeof resolvedSearchParams.controlType === 'string' ? Number(resolvedSearchParams.controlType) : undefined,
      verificationStatus: typeof resolvedSearchParams.verificationStatus === 'string' ? Number(resolvedSearchParams.verificationStatus) : undefined,
      responsibleUserId: typeof resolvedSearchParams.responsibleUserId === 'string' ? resolvedSearchParams.responsibleUserId : undefined,
      responsibleDepartmentId:
        typeof resolvedSearchParams.responsibleDepartmentId === 'string' ? resolvedSearchParams.responsibleDepartmentId : undefined,
      locale: locale
    }).catch(() => undefined),
    fetchUsers(),
    fetchDepartments()
  ])

  return <ControlsListTable initialData={initialData} users={users} departments={departments} />
}
