/**
 * Evacuation Sub-Module — Server-Side Queries
 *
 * Server Components and layouts ONLY.
 * DO NOT import this file in 'use client' components.
 *
 * Pattern mirrors environmentalQueries.ts exactly:
 *   fetchEvacuations(params)     → EvacuationListResponse  (paginated list)
 *   fetchEvacuationById(id)      → EvacuationDetailDto     (full detail)
 *   fetchTeamAssignments()       → TeamAssignmentDto[]
 *   fetchEvacuationStatistics()  → EvacuationStatisticsDto
 *
 * next.tags wires each fetch into the cache tag system so that
 * updateTag(CACHE_TAGS.evacuations / evacuationById) in Server Actions busts
 * the cached SSR response.
 */

import { serverFetch, buildQuery } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import type {
  EvacuationListResponse,
  EvacuationDetailDto,
  TeamAssignmentDto,
  EvacuationStatisticsDto
} from '@/views/smss/module2/evacuations/types/evacuation-contracts'

const EP = ENDPOINT_PATHS.evacuation

// Re-export types consumed by page.tsx files so they don't need a second import
export type { EvacuationListResponse, EvacuationDetailDto, TeamAssignmentDto, EvacuationStatisticsDto }

export interface EvacuationQueryParams {
  Page?: number
  PageSize?: number
  status?: number
  type?: number
  from?: string
  to?: string
  search?: string
}

/**
 * Fetch a paginated, filtered list of evacuations — returns EvacuationListResponse.
 * Tagged with CACHE_TAGS.evacuations — invalidated by create/delete/lifecycle actions.
 */
export async function fetchEvacuations(params: EvacuationQueryParams = {}): Promise<EvacuationListResponse> {
  const query = buildQuery({
    Page: params.Page,
    PageSize: params.PageSize,
    status: params.status,
    type: params.type,
    from: params.from,
    to: params.to,
    SearchTerm: params.search
  })

  const raw = await serverFetch<EvacuationListResponse | EvacuationDetailDto[]>(`${EP.list}${query}`, {
    next: { tags: [CACHE_TAGS.evacuations] }
  })

  // Handle both paginated wrapper and flat array responses
  if (Array.isArray(raw)) {
    return {
      items: raw as unknown as EvacuationListResponse['items'],
      totalCount: raw.length,
      page: 1,
      pageSize: raw.length || 10,
      totalPages: 1,
      hasPreviousPage: false,
      hasNextPage: false
    }
  }

  return raw as EvacuationListResponse
}

/**
 * Fetch a single evacuation by ID — returns full EvacuationDetailDto.
 * Tagged with CACHE_TAGS.evacuationById(id) — invalidated by update/lifecycle actions.
 */
export async function fetchEvacuationById(id: string): Promise<EvacuationDetailDto> {
  return serverFetch<EvacuationDetailDto>(EP.byId(id), {
    next: { tags: [CACHE_TAGS.evacuationById(id)] }
  })
}

/**
 * Fetch all team assignments for the admin panel and form dropdowns.
 * Tagged with CACHE_TAGS.evacuationAssignments — invalidated by assignment mutations.
 */
export async function fetchTeamAssignments(): Promise<TeamAssignmentDto[]> {
  const raw = await serverFetch<TeamAssignmentDto[] | { items: TeamAssignmentDto[] }>(EP.teamAssignments, {
    next: { tags: [CACHE_TAGS.evacuationAssignments] }
  })

  if (Array.isArray(raw)) return raw
  if ('items' in raw) return raw.items
  return []
}

/**
 * Fetch evacuation aggregate statistics for the dashboard.
 * Tagged with CACHE_TAGS.evacuationStats — invalidated by any mutation.
 */
export async function fetchEvacuationStatistics(): Promise<EvacuationStatisticsDto> {
  return serverFetch<EvacuationStatisticsDto>(EP.statistics, {
    next: { tags: [CACHE_TAGS.evacuationStats] }
  })
}
