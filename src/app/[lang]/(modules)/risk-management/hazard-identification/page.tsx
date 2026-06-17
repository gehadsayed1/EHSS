/**
 * Hazard Identification page — Server Component.
 *
 * Fetches the first page of hazards + sites lookup server-side so the
 * table renders with data on first load and the modal opens instantly.
 */

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

import HazardListTable from '@/views/smss/module6/hazards/HazardListTable'
import { fetchHazardsPaged } from '@/server/queries/hazardQueries'
import { fetchSites } from '@/server/queries/lookupQueries'
import { parsePage, parsePageSize } from '@/lib/pagination'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

const HazardIdentificationPage = async ({ searchParams }: Props) => {
  await checkPagePermission(PERMISSIONS.HAZARDS.VIEW)
  const params = await searchParams

  const [initialData, sites] = await Promise.all([
    fetchHazardsPaged({
      Page: parsePage(params),
      PageSize: parsePageSize(params),
      status: typeof params.status === 'string' && params.status !== '' ? Number(params.status) : undefined,
      source: typeof params.source === 'string' ? params.source : undefined,
      SearchTerm: typeof params.search === 'string' ? params.search : undefined
    }).catch(() => undefined),
    fetchSites()
  ])

  return <HazardListTable initialData={initialData} sites={sites} />
}

export default HazardIdentificationPage
