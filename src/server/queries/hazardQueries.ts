/**
 * Server-side hazard data queries.
 * Used by Server Components only. Do NOT import in 'use client' files.
 *
 * The hazard API returns a flat array (no paged envelope).
 * Pagination, search, and status/source filtering are applied server-side
 * here, mirroring the client-side getHazardsPaged logic in hazardService.ts.
 *
 * next.tags wires the fetch into the cache tag system so that
 * revalidateTag(CACHE_TAGS.hazards) in Server Actions busts the cached response.
 *
 * NOTE — Backend DTO gap:
 * The hazard list response does not include riskTitle / riskNumber.
 * HazardListTable performs a secondary getRisks() call client-side to enrich rows.
 * This should be resolved by adding riskTitle/riskNumber to the backend hazard list DTO.
 */

import { serverFetch, buildQuery } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import type { HazardPagedResponse, HazardPagedParams, HazardListItem } from '@/services/hazardService'

export type { HazardPagedResponse, HazardPagedParams }

/**
 * Tagged with CACHE_TAGS.hazards — invalidated by createHazardAction, updateHazardAction,
 * deleteHazardAction, linkHazardToRiskAction.
 */
export async function fetchHazardsPaged(params: HazardPagedParams = {}): Promise<HazardPagedResponse> {
  // Only status and source are accepted by the API as query params
  const query = buildQuery({
    status: params.status !== undefined && params.status !== '' ? params.status : undefined,
    source: params.source || undefined
  })

  const raw = await serverFetch<HazardListItem[] | { items: HazardListItem[] }>(`/Risk/hazards${query}`, {
    next: { tags: [CACHE_TAGS.hazards] }
  })
  let allItems: HazardListItem[] = Array.isArray(raw) ? raw : (raw?.items ?? [])

  // Client-side search filter (API does not support SearchTerm)
  if (params.SearchTerm) {
    const q = params.SearchTerm.toLowerCase()
    allItems = allItems.filter(
      h =>
        h.hazardType?.toLowerCase().includes(q) ||
        h.hazardTypeAr?.toLowerCase().includes(q) ||
        h.description?.toLowerCase().includes(q) ||
        h.hazardNumber?.toLowerCase().includes(q) ||
        h.taskOrProcess?.toLowerCase().includes(q) ||
        h.potentialConsequence?.toLowerCase().includes(q)
    )
  }

  const page = params.Page ?? 1
  const pageSize = params.PageSize ?? 10
  const totalCount = allItems.length
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))
  const start = (page - 1) * pageSize

  return {
    items: allItems.slice(start, start + pageSize),
    totalCount,
    page,
    pageSize,
    totalPages,
    hasPreviousPage: page > 1,
    hasNextPage: page < totalPages
  }
}
