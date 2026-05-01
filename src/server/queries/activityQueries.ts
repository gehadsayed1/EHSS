/**
 * Server-side activity lookup queries.
 * Used by Server Components only — do NOT import in 'use client' files.
 */

import { serverFetch, buildQuery } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import type { ActivityListResponse, ActivityParams, ActivityDataType } from '@/services/lookupService'

export type { ActivityListResponse, ActivityParams, ActivityDataType }

/**
 * Fetch a paginated list of activities.
 * Tagged with CACHE_TAGS.activities — invalidated by create/delete/toggle.
 */
export async function fetchActivitiesPaged(params: ActivityParams = {}): Promise<ActivityListResponse> {
  const query = buildQuery({
    Page: params.Page,
    PageSize: params.PageSize,
    SearchTerm: params.SearchTerm,
    SortBy: params.SortBy,
    SortOrder: params.SortOrder,
    isActive: params.isActive
  })

  return serverFetch<ActivityListResponse>(`/Lookup/activities/paged${query}`, {
    next: { tags: [CACHE_TAGS.activities] }
  })
}

/**
 * Fetch a single activity by ID.
 * Tagged with CACHE_TAGS.activityById(id).
 */
export async function fetchActivityById(id: number): Promise<ActivityDataType> {
  return serverFetch<ActivityDataType>(`/Lookup/activities/${id}`, {
    next: { tags: [CACHE_TAGS.activityById(String(id))] }
  })
}
