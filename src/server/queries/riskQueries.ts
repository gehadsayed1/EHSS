/**
 * Server-side risk data queries.
 * Used by Server Components and layouts only.
 * Do NOT import in 'use client' files.
 *
 * DTO split:
 *   fetchRisks     → RiskListItemDTO[]  (lean, list-only fields)
 *   fetchRiskById  → RiskDataType       (full detail payload)
 *
 * next.tags wires each fetch into the cache tag system so that
 * revalidateTag(CACHE_TAGS.risks / riskById) in Server Actions busts
 * the cached SSR response.
 */

import { serverFetch, buildQuery } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import type { RiskDataType, RiskListItemDTO, RiskListResponse, RiskParams } from '@/services/riskService'

export type { RiskDataType, RiskListItemDTO, RiskListResponse, RiskParams }

// Keep RiskResponse as alias so existing imports don't break
export type RiskResponse = RiskListResponse

/**
 * Fetch a paginated, filtered list of risks — returns lean RiskListItemDTO[].
 * Tagged with CACHE_TAGS.risks — invalidated by createRiskAction, deleteRiskAction, updateRiskStatusAction.
 */
export async function fetchRisks(params: RiskParams = {}): Promise<RiskListResponse> {
  const query = buildQuery({
    Page: params.Page,
    PageSize: params.PageSize,
    SearchTerm: params.SearchTerm,
    status: params.status,
    departmentId: params.departmentId,
    isChemical: params.isChemical,
    SortBy: params.SortBy,
    SortOrder: params.SortOrder,
    riskLevel: params.riskLevel
  })

  return serverFetch<RiskListResponse>(`/Risk/paged${query}`, {
    next: { tags: [CACHE_TAGS.risks] }
  })
}

/**
 * Fetch a single risk by ID — returns full RiskDataType (detail payload).
 * Tagged with CACHE_TAGS.riskById(id) — invalidated by updateRiskAction, closeRiskAction, reopenRiskAction.
 */
export async function fetchRiskById(id: string): Promise<RiskDataType> {
  return serverFetch<RiskDataType>(`/Risk/${id}`, {
    next: { tags: [CACHE_TAGS.riskById(id)] }
  })
}
