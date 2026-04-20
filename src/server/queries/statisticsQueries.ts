/**
 * Server-side statistics query.
 * Used by Server Components only. Do NOT import in 'use client' files.
 *
 * Statistics are semi-static — they change when risks/controls/JSAs are
 * mutated, not on every request. Use revalidate: 120 so the dashboard
 * feels fresh without hammering the backend on every visit.
 */

import { serverFetch } from '@/server/fetchWithAuth'
import type { RiskStatisticsResponse } from '@/services/riskService'

export type { RiskStatisticsResponse }

export async function fetchStatistics(): Promise<RiskStatisticsResponse> {
  return serverFetch<RiskStatisticsResponse>('/Risk/statistics', {
    next: { revalidate: 120 }
  })
}
