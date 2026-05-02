/**
 * Server-side region lookup queries.
 * Used by Server Components only — do NOT import in 'use client' files.
 */

import { serverFetch, buildQuery } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import type { RegionListResponse, RegionParams, RegionDataType, LookupAllResponse } from '@/services/lookupService'

export type { RegionListResponse, RegionParams, RegionDataType, LookupAllResponse }

/**
 * Fetch a paginated list of regions.
 * Tagged with CACHE_TAGS.regions — invalidated by create/delete/toggle.
 */
export async function fetchRegionsPaged(params: RegionParams = {}): Promise<RegionListResponse> {
  const query = buildQuery({
    Page: params.Page,
    PageSize: params.PageSize,
    SearchTerm: params.SearchTerm,
    SortBy: params.SortBy,
    SortOrder: params.SortOrder,
    isActive: params.isActive
  })

  return serverFetch<RegionListResponse>(`/Lookup/regions/paged${query}`, {
    next: { tags: [CACHE_TAGS.regions] }
  })
}

/**
 * Fetch a single region by ID.
 * Tagged with CACHE_TAGS.regionById(id).
 */
export async function fetchRegionById(id: number): Promise<RegionDataType> {
  return serverFetch<RegionDataType>(`/Lookup/regions/${id}`, {
    next: { tags: [CACHE_TAGS.regionById(String(id))] }
  })
}

/**
 * Fetch all active regions (for dropdowns).
 * @deprecated Use fetchLookupAll() instead — it returns regions, cities, and activities in one call.
 */
export async function fetchAllRegions(): Promise<RegionDataType[]> {
  try {
    const res = await serverFetch<RegionDataType[]>('/Lookup/regions', {
      next: { tags: [CACHE_TAGS.regions] }
    })
    return Array.isArray(res) ? res : []
  } catch {
    return []
  }
}

/**
 * Fetch all lookup data in one call — regions, cities, activities.
 * Use this for dropdown population and relationship graph data.
 * Tagged with regions + cities + activities cache tags.
 */
export async function fetchLookupAll(): Promise<LookupAllResponse> {
  try {
    const res = await serverFetch<LookupAllResponse>('/Lookup/all', {
      next: { tags: [CACHE_TAGS.regions, CACHE_TAGS.cities, CACHE_TAGS.activities] }
    })
    return res ?? { activities: [], cities: [], regions: [] }
  } catch {
    return { activities: [], cities: [], regions: [] }
  }
}
