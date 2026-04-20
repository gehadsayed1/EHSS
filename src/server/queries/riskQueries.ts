/**
 * Server-side risk data queries.
 * Used by Server Components and layouts only.
 * Do NOT import in 'use client' files.
 *
 * These mirror the existing src/services/riskService.ts contract exactly
 * so pages can switch between client and server fetching without type changes.
 */

import { serverFetch, buildQuery } from '@/server/fetchWithAuth'
import type { RiskDataType, RiskParams, RiskResponse } from '@/services/riskService'

export type { RiskDataType, RiskParams, RiskResponse }

/**
 * Fetch a paginated, filtered list of risks.
 * Equivalent to client-side getRisks() in riskService.ts.
 */
export async function fetchRisks(params: RiskParams = {}): Promise<RiskResponse> {
  const query = buildQuery({
    Page: params.Page,
    PageSize: params.PageSize,
    SearchTerm: params.SearchTerm,
    status: params.status,
    departmentId: params.departmentId,
    SortBy: params.SortBy,
    SortOrder: params.SortOrder,
    riskLevel: params.riskLevel
  })

  return serverFetch<RiskResponse>(`/Risk/paged${query}`)
}

/**
 * Fetch a single risk by ID.
 * Equivalent to client-side getRiskById() in riskService.ts.
 */
export async function fetchRiskById(id: string): Promise<RiskDataType> {
  return serverFetch<RiskDataType>(`/Risk/${id}`)
}
