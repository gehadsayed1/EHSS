/**
 * Hazard Identification page — Server Component.
 *
 * Fetches the first page of hazards server-side so the table renders with
 * data on the initial HTML response — no loading spinner on first visit.
 *
 * searchParams is typed as Promise<...> per Next.js 15+ requirement.
 * Falls back gracefully if the server fetch fails.
 */

import HazardListTable from '@/views/smss/module6/hazards/HazardListTable'
import { fetchHazardsPaged } from '@/server/queries/hazardQueries'
import { parsePage, parsePageSize } from '@/lib/pagination'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

const HazardIdentificationPage = async ({ searchParams }: Props) => {
  const params = await searchParams

  const initialData = await fetchHazardsPaged({
    Page: parsePage(params),
    PageSize: parsePageSize(params),
    status: typeof params.status === 'string' && params.status !== '' ? Number(params.status) : undefined,
    source: typeof params.source === 'string' ? params.source : undefined,
    SearchTerm: typeof params.search === 'string' ? params.search : undefined
  }).catch(() => undefined)

  return <HazardListTable initialData={initialData} />
}

export default HazardIdentificationPage
