/**
 * Server-side JSA data queries.
 * Used by Server Components only. Do NOT import in 'use client' files.
 */

import { serverFetch, buildQuery } from '@/server/fetchWithAuth'
import type { JSAPagedResponse, JSAPagedParams } from '@/services/jsaService'

export type { JSAPagedResponse, JSAPagedParams }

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

  return serverFetch<JSAPagedResponse>(`/Risk/jsas/paged${query}`)
}
