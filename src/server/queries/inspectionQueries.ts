/**
 * Server-side inspection data queries.
 * Used by Server Components and layouts only.
 * Do NOT import in 'use client' files.
 *
 * Matches riskQueries.ts pattern exactly:
 *   fetchInspections     → InspectionsResponse  (paginated list)
 *   fetchInspectors     → UserType[]           (lookup data)
 *
 * next.tags wires each fetch into the cache tag system so that
 * revalidateTag(CACHE_TAGS.inspections / inspectors) in Server Actions busts
 * the cached SSR response.
 */

import { serverFetch, buildQuery } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import type { InspectionListResponse, InspectionsParams, UserType } from '@/services/operations-safety-services/inspections'

export type { InspectionListResponse, InspectionsParams, UserType }

/**
 * Fetch a paginated, filtered list of inspections — returns InspectionListResponse.
 * Tagged with CACHE_TAGS.inspections — invalidated by create/delete inspection actions.
 */
export async function fetchInspections(params: InspectionsParams = {}): Promise<InspectionListResponse> {
  const query = buildQuery({
    Page: params.Page,
    PageSize: params.PageSize,
    SearchTerm: params.SearchTerm,
    status: params.status,
    inspectorId: params.inspectorId,
    from: params.from,
    to: params.to
  })

  return serverFetch<InspectionListResponse>(`/Inspections/paged${query}`, {
    next: { tags: [CACHE_TAGS.inspections] }
  })
}

/**
 * Fetch all inspectors for lookup dropdowns.
 * Tagged with CACHE_TAGS.inspectors — invalidated by user management actions.
 */
export async function fetchInspectors(): Promise<UserType[]> {
  return serverFetch<UserType[]>(`/Users/get-inspector-users`, {
    next: { tags: [CACHE_TAGS.inspectors] }
  })
}
