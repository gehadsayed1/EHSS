/**
 * Environmental Case Types admin page — Server Component.
 * Fetches initial data via SSR and passes it to the client container.
 */

import { fetchCaseTypesPaged } from '@/server/queries/environmentalQueries'
import CaseTypeListTable from '@/views/smss/environmental/case-types/CaseTypeListTable'

const EnvironmentalCaseTypesPage = async () => {
  let initialData:
    | { items: import('@/services/operations-safety-services/environmental').CaseTypeDetailType[]; totalCount: number }
    | undefined

  try {
    const result = await fetchCaseTypesPaged({ Page: 1, PageSize: 10 })
    initialData = { items: result.items, totalCount: result.totalCount }
  } catch (error) {
    console.warn('[EnvironmentalCaseTypesPage] Failed to fetch case types:', error)
    initialData = undefined
  }

  return <CaseTypeListTable initialData={initialData} />
}

export default EnvironmentalCaseTypesPage
