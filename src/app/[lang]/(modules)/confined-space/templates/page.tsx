import { fetchConfinedSpaceTemplates } from '@/server/queries/confinedSpacesQueries'
import ConfinedSpaceTemplateListTable from '@/views/smss/confined-space/templates/ConfinedSpaceTemplateListTable'

const ConfinedSpaceTemplatesPage = async () => {
  let initialData: Awaited<ReturnType<typeof fetchConfinedSpaceTemplates>> | undefined

  try {
    const templates = await fetchConfinedSpaceTemplates()
    initialData = templates as unknown as Awaited<ReturnType<typeof fetchConfinedSpaceTemplates>>
  } catch (error) {
    console.warn('[ConfinedSpaceTemplatesPage] Failed to fetch templates:', error)
    initialData = undefined
  }

  const normalizedData = Array.isArray(initialData)
    ? { items: initialData, totalCount: initialData.length, page: 1, pageSize: initialData.length || 10, totalPages: 1, hasPreviousPage: false, hasNextPage: false }
    : (initialData as unknown as { items: typeof initialData; totalCount: number; page: number; pageSize: number; totalPages: number; hasPreviousPage: boolean; hasNextPage: boolean } | undefined)

  return <ConfinedSpaceTemplateListTable initialData={normalizedData} />
}

export default ConfinedSpaceTemplatesPage
