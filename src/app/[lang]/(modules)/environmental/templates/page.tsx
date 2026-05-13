/**
 * Environmental Templates admin page — Server Component.
 *
 * Fetches initial template list data via SSR and passes it to the client container.
 * Cache is tagged with CACHE_TAGS.envTemplates — invalidated by template mutations.
 */

import { fetchEnvironmentalTemplates } from '@/server/queries/environmentalQueries'
import EnvTemplatesListTable from '@/views/smss/environmental/templates/EnvTemplatesListTable'

const EnvironmentalTemplatesPage = async () => {
  let initialData: Awaited<ReturnType<typeof fetchEnvironmentalTemplates>> | undefined

  try {
    const templates = await fetchEnvironmentalTemplates()
    // Wrap flat array into paginated shape for the client container
    initialData = templates as unknown as Awaited<ReturnType<typeof fetchEnvironmentalTemplates>>
  } catch (error) {
    console.warn('[EnvironmentalTemplatesPage] Failed to fetch templates:', error)
    initialData = undefined
  }

  // Normalize: API may return flat array or paginated object
  const normalizedData = Array.isArray(initialData)
    ? {
        items: initialData,
        totalCount: initialData.length,
        page: 1,
        pageSize: initialData.length || 10,
        totalPages: 1,
        hasPreviousPage: false,
        hasNextPage: false
      }
    : (initialData as unknown as
        | {
            items: import('@/services/operations-safety-services/environmental').EnvironmentalTemplateListItemDTO[]
            totalCount: number
            page: number
            pageSize: number
            totalPages: number
            hasPreviousPage: boolean
            hasNextPage: boolean
          }
        | undefined)

  return <EnvTemplatesListTable initialData={normalizedData} />
}

export default EnvironmentalTemplatesPage
