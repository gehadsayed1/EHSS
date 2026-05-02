/**
 * Server-side city lookup queries.
 * Used by Server Components only — do NOT import in 'use client' files.
 */

import { serverFetch, buildQuery } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import type { CityListResponse, CityParams, CityDataType } from '@/services/lookupService'

export type { CityListResponse, CityParams, CityDataType }

/**
 * Fetch a paginated list of cities.
 * Tagged with CACHE_TAGS.cities — invalidated by create/delete/toggle.
 */
export async function fetchCitiesPaged(params: CityParams = {}): Promise<CityListResponse> {
  const query = buildQuery({
    Page: params.Page,
    PageSize: params.PageSize,
    SearchTerm: params.SearchTerm,
    SortBy: params.SortBy,
    SortOrder: params.SortOrder,
    isActive: params.isActive,
    regionCode: params.regionCode
  })

  return serverFetch<CityListResponse>(`/Lookup/cities/paged${query}`, {
    next: { tags: [CACHE_TAGS.cities] }
  })
}

/**
 * Fetch a single city by ID.
 * Tagged with CACHE_TAGS.cityById(id).
 */
export async function fetchCityById(id: number): Promise<CityDataType> {
  return serverFetch<CityDataType>(`/Lookup/cities/${id}`, {
    next: { tags: [CACHE_TAGS.cityById(String(id))] }
  })
}
