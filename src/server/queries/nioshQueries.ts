/**
 * Server-side NIOSH Lifting Analysis queries.
 * Used by Server Components only — do NOT import in 'use client' files.
 *
 * DTO split:
 *   fetchNioshAnalyses  → NioshListItemDTO[]  (lean, list-only fields)
 *   fetchNioshById      → NioshAnalysisDTO    (full detail payload)
 *
 * next.tags wires each fetch into the cache tag system so that
 * updateTag(CACHE_TAGS.niosh) in Server Actions busts the cached SSR response.
 */

import { serverFetch, buildQuery } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import type { NioshListResponse, NioshAnalysisDTO, NioshParams } from '@/services/nioshService'

export type { NioshListResponse, NioshAnalysisDTO, NioshParams }

/**
 * Fetch a paginated, filtered list of NIOSH analyses — returns lean NioshListItemDTO[].
 * Tagged with CACHE_TAGS.niosh — invalidated by calculateAndSaveNioshAction, deleteNioshAction.
 */
export async function fetchNioshAnalyses(params: NioshParams = {}): Promise<NioshListResponse> {
  const query = buildQuery({
    pageNumber: params.pageNumber,
    pageSize: params.pageSize,
    SearchTerm: params.SearchTerm,
    riskStatus: params.riskStatus,
    departmentId: params.departmentId,
    SortBy: params.SortBy,
    SortOrder: params.SortOrder
  })

  return serverFetch<NioshListResponse>(`/Niosh/analyses${query}`, {
    next: { tags: [CACHE_TAGS.niosh] }
  })
}

/**
 * Fetch a single NIOSH analysis by ID — returns full NioshAnalysisDTO.
 * Tagged with CACHE_TAGS.nioshById(id) — invalidated on update of that record.
 */
export async function fetchNioshById(id: string): Promise<NioshAnalysisDTO> {
  return serverFetch<NioshAnalysisDTO>(`/Niosh/analysis/${id}`, {
    next: { tags: [CACHE_TAGS.nioshById(id)] }
  })
}
