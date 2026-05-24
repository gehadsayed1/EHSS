import { serverFetch, buildQuery } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import type {
  ConfinedSpacePermitListResponse,
  ConfinedSpacePermitDetailType,
  ConfinedSpaceTemplateListItemDTO,
  ConfinedSpaceTemplateDetailType,
  ConfinedSpacePermitParams,
  ConfinedSpaceTemplatesParams,
  ConfinedSpaceStatistics,
  ConfinedSpaceTemplateListItemDTO,
  ConfinedSpaceWorker,
  ConfinedSpaceGasReading,
  ConfinedSpaceWorkersParams,
  ConfinedSpaceGasReadingsParams
} from '@/services/operations-safety-services/confinedSpace'

const EP = ENDPOINT_PATHS.operationsSafety.confinedSpace

export type {
  ConfinedSpacePermitListResponse,
  ConfinedSpacePermitDetailType,
  ConfinedSpaceTemplateListItemDTO,
  ConfinedSpaceTemplateDetailType,
  ConfinedSpacePermitParams,
  ConfinedSpaceTemplatesParams
}

export async function fetchConfinedSpacePermits(params: ConfinedSpacePermitParams = {}): Promise<ConfinedSpacePermitListResponse> {
  const query = buildQuery({
    Page: params.Page,
    PageSize: params.PageSize,
    SortBy: params.SortBy,
    SortOrder: params.SortOrder,
    SearchTerm: params.SearchTerm,
    status: params.status,
    location: params.location,
    from: params.from,
    to: params.to
  })

  return serverFetch<ConfinedSpacePermitListResponse>(`${EP.permits.list}${query}`, {
    next: { tags: [CACHE_TAGS.confinedSpaces] }
  })
}

export async function fetchConfinedSpacePermitById(id: string): Promise<ConfinedSpacePermitDetailType> {
  return serverFetch<ConfinedSpacePermitDetailType>(EP.permits.detail(id), {
    next: { tags: [CACHE_TAGS.confinedSpaceById(id)] }
  })
}

export async function fetchConfinedSpaceTemplates(): Promise<ConfinedSpaceTemplateListItemDTO[]> {
  return serverFetch<ConfinedSpaceTemplateListItemDTO[]>(EP.templates.list, {
    next: { tags: [CACHE_TAGS.confinedSpaceTemplates] }
  })
}

export async function fetchConfinedSpaceTemplatesPaged(params: ConfinedSpaceTemplatesParams = {}): Promise<{
  items: ConfinedSpaceTemplateListItemDTO[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}> {
  const query = buildQuery(params as Record<string, string | number | boolean | undefined | null>)
  const raw = await serverFetch<
    | {
        items: ConfinedSpaceTemplateListItemDTO[]
        totalCount: number
        page: number
        pageSize: number
        totalPages: number
        hasPreviousPage: boolean
        hasNextPage: boolean
      }
    | ConfinedSpaceTemplateListItemDTO[]
  >(`${EP.templates.listPaged}${query}`, {
    next: { tags: [CACHE_TAGS.confinedSpaceTemplates] }
  })
  if (Array.isArray(raw)) {
    return {
      items: raw,
      totalCount: raw.length,
      page: 1,
      pageSize: raw.length || 10,
      totalPages: 1,
      hasPreviousPage: false,
      hasNextPage: false
    }
  }
  return raw
}

export async function fetchConfinedSpaceTemplateById(id: string): Promise<ConfinedSpaceTemplateDetailType> {
  return serverFetch<ConfinedSpaceTemplateDetailType>(EP.templates.detail(id), {
    next: { tags: [CACHE_TAGS.confinedSpaceTemplates] }
  })
}

export async function fetchConfinedSpaceWorkers(permitId: string): Promise<ConfinedSpaceWorker[]> {
  return serverFetch<ConfinedSpaceWorker[]>(EP.workers.list(permitId), {
    next: { tags: [CACHE_TAGS.confinedSpaceById(permitId)] }
  })
}

export async function fetchConfinedSpaceWorkersPaged(
  permitId: string,
  params: ConfinedSpaceWorkersParams = {}
): Promise<ConfinedSpacePermitListResponse> {
  const query = buildQuery(params as Record<string, string | number | boolean | undefined | null>)
  return serverFetch<ConfinedSpacePermitListResponse>(`${EP.workers.listPaged(permitId)}${query}`, {
    next: { tags: [CACHE_TAGS.confinedSpaceById(permitId)] }
  })
}

export async function fetchConfinedSpaceGasReadings(permitId: string): Promise<ConfinedSpaceGasReading[]> {
  return serverFetch<ConfinedSpaceGasReading[]>(EP.gasReadings.list(permitId), {
    next: { tags: [CACHE_TAGS.confinedSpaceById(permitId)] }
  })
}

export async function fetchConfinedSpaceGasReadingsPaged(
  permitId: string,
  params: ConfinedSpaceGasReadingsParams = {}
): Promise<{
  items: ConfinedSpaceGasReading[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}> {
  const query = buildQuery(params as Record<string, string | number | boolean | undefined | null>)
  return serverFetch<{
    items: ConfinedSpaceGasReading[]
    totalCount: number
    page: number
    pageSize: number
    totalPages: number
    hasPreviousPage: boolean
    hasNextPage: boolean
  }>(`${EP.gasReadings.listPaged(permitId)}${query}`, {
    next: { tags: [CACHE_TAGS.confinedSpaceById(permitId)] }
  })
}

export async function fetchConfinedSpaceStatistics(): Promise<ConfinedSpaceStatistics> {
  return serverFetch<ConfinedSpaceStatistics>(EP.statistics.overview, {
    next: { tags: [CACHE_TAGS.confinedSpaceStatistics] }
  })
}


