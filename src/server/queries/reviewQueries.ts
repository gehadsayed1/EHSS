/**
 * Server-side review monitoring query.
 * Used by Server Components only. Do NOT import in 'use client' files.
 *
 * Fetches the first page of cross-risk reviews for the monitoring view.
 * Subsequent filter/page changes remain client-side via riskReviewService.
 *
 * next.tags wires the fetch into the cache tag system so that
 * revalidateTag(CACHE_TAGS.reviews) in Server Actions busts the cached response.
 */

import { serverFetch, buildQuery } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import type { RiskReviewResponse } from '@/services/riskReviewService'

export interface ReviewPagedResponse {
  items: RiskReviewResponse[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
}

export interface ReviewPagedParams {
  Page?: number
  PageSize?: number
  SearchTerm?: string
}

/**
 * Tagged with CACHE_TAGS.reviews — invalidated by createReviewAction, deleteReviewAction, closeRiskAction.
 */
export async function fetchAllReviewsPaged(params: ReviewPagedParams = {}): Promise<ReviewPagedResponse> {
  const query = buildQuery({
    Page: params.Page,
    PageSize: params.PageSize,
    SearchTerm: params.SearchTerm
  })

  return serverFetch<ReviewPagedResponse>(`/Risk/reviews/paged${query}`, {
    next: { tags: [CACHE_TAGS.reviews] }
  })
}
