import HazardListTable from '@/views/smss/module6/hazards/HazardListTable'
import { fetchHazardsPaged } from '@/server/queries/hazardQueries'

interface PageProps {
  searchParams: { page?: string; pageSize?: string; status?: string; source?: string; search?: string }
}

const HazardIdentificationPage = async ({ searchParams }: PageProps) => {
  const page = Number(searchParams.page ?? 1)
  const pageSize = Number(searchParams.pageSize ?? 10)

  const initialData = await fetchHazardsPaged({
    Page: page,
    PageSize: pageSize,
    status: searchParams.status !== undefined ? Number(searchParams.status) : undefined,
    source: searchParams.source || undefined,
    SearchTerm: searchParams.search || undefined
  }).catch(() => undefined)

  return <HazardListTable initialData={initialData} />
}

export default HazardIdentificationPage
