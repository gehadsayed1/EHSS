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
  EvacuationAttachmentDto,
  EvacuationCorrectiveActionDto,
  TeamAssignmentDto,
  EvacuationStatisticsDto,
  EvacuationTemplateDto,
  EvacuationTemplateListResponse
} from '@/views/smss/module2/evacuations/types/evacuation-contracts'

const EP = ENDPOINT_PATHS.evacuation

// Re-export types consumed by page.tsx files so they don't need a second import
export type {
  EvacuationListResponse,
  EvacuationDetailDto,
  EvacuationAttachmentDto,
  EvacuationCorrectiveActionDto,
  TeamAssignmentDto,
  EvacuationStatisticsDto,
  EvacuationTemplateDto,
  EvacuationTemplateListResponse
}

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
 *
 * API: GET /Evacuation/paged — supports Page, PageSize, SearchTerm, status, type, from, to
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

/**
 * Fetch evacuation templates (paginated) for the admin page.
 * API: GET /Evacuation/templates/paged — supports Page, PageSize, SearchTerm, isActive, emergencyType
 * Tagged with CACHE_TAGS.evacuationTemplates.
 */
export async function fetchEvacuationTemplates(
  params: Record<string, unknown> = {}
): Promise<EvacuationTemplateListResponse> {
  const query = buildQuery(params as Record<string, string | number | boolean | undefined | null>)
  const raw = await serverFetch<EvacuationTemplateListResponse | EvacuationTemplateDto[]>(
    `${EP.templates.list}/paged${query}`,
    { next: { tags: [CACHE_TAGS.evacuationTemplates] } }
  )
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
  return raw as EvacuationTemplateListResponse
}

/**
 * Fetch only active evacuation templates — used in the Create Evacuation form dropdown.
 * Tagged with CACHE_TAGS.evacuationTemplates.
 */
export async function fetchActiveEvacuationTemplates(): Promise<EvacuationTemplateDto[]> {
  const raw = await serverFetch<EvacuationTemplateDto[] | EvacuationTemplateListResponse>(EP.templates.active, {
    next: { tags: [CACHE_TAGS.evacuationTemplates] }
  })
  if (Array.isArray(raw)) return raw
  if ('items' in raw) return raw.items
  return []
}

/**
 * Fetch a single evacuation template by ID.
 * Tagged with CACHE_TAGS.evacuationTemplateById(id).
 */
export async function fetchEvacuationTemplateById(id: string): Promise<EvacuationTemplateDto> {
  return serverFetch<EvacuationTemplateDto>(EP.templates.detail(id), {
    next: { tags: [CACHE_TAGS.evacuationTemplateById(id)] }
  })
}

/**
 * Fetch evacuation attachments for a given evacuation.
 * Tagged with CACHE_TAGS.evacuationAttachments(evacuationId).
 */
export async function fetchEvacuationAttachments(
  evacuationId: string
): Promise<EvacuationAttachmentDto[]> {
  const raw = await serverFetch<EvacuationAttachmentDto[] | { items: EvacuationAttachmentDto[] }>(
    EP.attachments.list(evacuationId),
    { next: { tags: [CACHE_TAGS.evacuationAttachments(evacuationId)] } }
  )
  if (Array.isArray(raw)) return raw
  if ('items' in raw) return raw.items
  return []
}

/**
 * Fetch evacuation corrective actions for a given evacuation.
 * Tagged with CACHE_TAGS.evacuationCorrectiveActions(evacuationId).
 */
export async function fetchEvacuationCorrectiveActions(
  evacuationId: string
): Promise<EvacuationCorrectiveActionDto[]> {
  const raw = await serverFetch<
    EvacuationCorrectiveActionDto[] | { items: EvacuationCorrectiveActionDto[] }
  >(EP.correctiveActions.list(evacuationId), {
    next: { tags: [CACHE_TAGS.evacuationCorrectiveActions(evacuationId)] }
  })
  if (Array.isArray(raw)) return raw
  if ('items' in raw) return raw.items
  return []
}
