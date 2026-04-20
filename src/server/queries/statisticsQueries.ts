/**
 * Server-side statistics query.
 * Used by Server Components only. Do NOT import in 'use client' files.
 *
 * Statistics are semi-static — they change when risks/controls/JSAs are
 * mutated, not on every request. revalidate: 120 provides a 2-minute
 * background refresh window. The tags array ensures revalidateTag(CACHE_TAGS.statistics)
 * in any Server Action also busts this cache immediately on mutation.
 */

import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import type { RiskStatisticsResponse } from '@/services/riskService'

export type { RiskStatisticsResponse }

/**
 * Tagged with CACHE_TAGS.statistics — invalidated by any mutation that changes aggregate counts:
 * createRiskAction, deleteRiskAction, createControlAction, deleteControlAction,
 * createJSAAction, deleteJSAAction, createHazardAction, deleteHazardAction,
 * closeRiskAction, reopenRiskAction.
 */
export async function fetchStatistics(): Promise<RiskStatisticsResponse> {
  return serverFetch<RiskStatisticsResponse>('/Risk/statistics', {
    next: { revalidate: 120, tags: [CACHE_TAGS.statistics] }
  })
}
