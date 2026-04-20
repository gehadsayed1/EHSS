/**
 * Server-side JSA data queries.
 * Used by Server Components only. Do NOT import in 'use client' files.
 *
 * next.tags wires the fetch into the cache tag system so that
 * revalidateTag(CACHE_TAGS.jsas) in Server Actions busts the cached response.
 */

import { serverFetch, buildQuery } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import type { JSAPagedResponse, JSAPagedParams } from '@/services/jsaService'

export type { JSAPagedResponse, JSAPagedParams }

/**
 * Tagged with CACHE_TAGS.jsas — invalidated by createJSAAction, deleteJSAAction, approveJSAAction, expireJSAAction.
 */
export async function fetchJSAPaged(params: JSAPagedParams = {}): Promise<JSAPagedResponse> {
  const query = buildQuery({
    Page: params.Page,
    PageSize: params.PageSize,
    SearchTerm: params.SearchTerm,
    status: params.status,
    departmentId: params.departmentId,
    SortBy: params.SortBy,
    SortOrder: params.SortOrder
  })

  return serverFetch<JSAPagedResponse>(`/Risk/jsas/paged${query}`, {
    next: { tags: [CACHE_TAGS.jsas] }
  })
}
