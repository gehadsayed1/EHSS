/**
 * Server-side lookup statistics queries.
 */

import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import type { LookupSummaryResponse } from '@/services/lookupService'

export type { LookupSummaryResponse }

/**
 * Fetch lookup summary statistics.
 * Tagged with CACHE_TAGS.lookupStatistics.
 */
export async function fetchLookupSummary(): Promise<LookupSummaryResponse> {
  return serverFetch<LookupSummaryResponse>('/Lookup/summary', {
    next: { tags: [CACHE_TAGS.lookupStatistics] }
  })
}
