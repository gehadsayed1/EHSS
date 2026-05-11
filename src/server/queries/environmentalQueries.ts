/**
 * EHS Environmental Cases — Server-Side Queries
 *
 * Server Components and layouts ONLY.
 * DO NOT import this file in 'use client' components.
 *
 * Pattern mirrors inspectionQueries.ts exactly:
 *   fetchEnvironmentalCases(params) → CaseListResponse   (paginated list)
 *   fetchEnvironmentalCaseById(id)  → CaseDetailType     (full detail)
 *   fetchEnvironmentalTemplates()   → EnvironmentalTemplateListItemDTO[]
 *
 * next.tags wires each fetch into the cache tag system so that
 * updateTag(CACHE_TAGS.envCases / envCaseById) in Server Actions busts
 * the cached SSR response.
 */

import { serverFetch, buildQuery } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import type {
  CaseListResponse,
  CaseDetailType,
  EnvironmentalTemplateListItemDTO,
  EnvironmentalTemplateDetailType,
  EnvironmentalCasesParams,
  EnvironmentalCaseStatistics,
  CaseTypeDetailType,
  CaseTypeListResponse
} from '@/services/operations-safety-services/environmental'

const EP = ENDPOINT_PATHS.operationsSafety.environmental

// Re-export types consumed by page.tsx files so they don't need a second import
export type {
  CaseListResponse,
  CaseDetailType,
  EnvironmentalTemplateListItemDTO,
  EnvironmentalTemplateDetailType,
  EnvironmentalCasesParams,
  CaseTypeDetailType,
  CaseTypeListResponse
}

/**
 * Fetch a paginated, filtered list of EHS cases — returns CaseListResponse.
 * Tagged with CACHE_TAGS.envCases — invalidated by create/delete/close actions.
 */
export async function fetchEnvironmentalCases(params: EnvironmentalCasesParams = {}): Promise<CaseListResponse> {
  const query = buildQuery({
    Page: params.Page,
    PageSize: params.PageSize,
    SearchTerm: params.SearchTerm,
    status: params.status,
    caseTypeId: params.caseTypeId,
    from: params.from,
    to: params.to
  })

  return serverFetch<CaseListResponse>(`${EP.cases.list}${query}`, {
    next: { tags: [CACHE_TAGS.envCases] }
  })
}

/**
 * Fetch a single EHS case by ID — returns full CaseDetailType with requirements.
 * Tagged with CACHE_TAGS.envCaseById(id) — invalidated by update/close actions.
 */
export async function fetchEnvironmentalCaseById(id: string): Promise<CaseDetailType> {
  return serverFetch<CaseDetailType>(EP.cases.detail(id), {
    next: { tags: [CACHE_TAGS.envCaseById(id)] }
  })
}

/**
 * Fetch all active EHS templates for the case creation form dropdown.
 * Tagged with CACHE_TAGS.envTemplates — invalidated by template mutations.
 */
export async function fetchEnvironmentalTemplates(): Promise<EnvironmentalTemplateListItemDTO[]> {
  return serverFetch<EnvironmentalTemplateListItemDTO[]>(EP.templates.list, {
    next: { tags: [CACHE_TAGS.envTemplates] }
  })
}

/**
 * Fetch a single EHS template by ID — returns full detail with requirements.
 * Tagged with CACHE_TAGS.envTemplates — invalidated by template mutations.
 */
export async function fetchEnvironmentalTemplateById(id: string): Promise<EnvironmentalTemplateDetailType> {
  return serverFetch<EnvironmentalTemplateDetailType>(EP.templates.detail(id), {
    next: { tags: [CACHE_TAGS.envTemplates] }
  })
}

/**
 * Fetch EHS aggregate statistics for the statistics page.
 * Tagged with CACHE_TAGS.envStatistics — invalidated by case/requirement mutations.
 */
export async function fetchEnvironmentalStatistics(): Promise<EnvironmentalCaseStatistics> {
  return serverFetch<EnvironmentalCaseStatistics>(EP.statistics.overview, {
    next: { tags: [CACHE_TAGS.envStatistics] }
  })
}

/**
 * Fetch paginated EHS case types for the admin list.
 * Tagged with CACHE_TAGS.envCaseTypes — invalidated by case type mutations.
 */
export async function fetchCaseTypesPaged(params?: {
  Page?: number
  PageSize?: number
  SearchTerm?: string
  isActive?: boolean
}): Promise<CaseTypeListResponse> {
  const query = buildQuery(params ?? {})
  const raw = await serverFetch<CaseTypeListResponse | CaseTypeDetailType[]>(`${EP.caseTypes.listPaged}${query}`, {
    next: { tags: [CACHE_TAGS.envCaseTypes] }
  })
  if (Array.isArray(raw)) {
    return {
      items: raw,
      totalCount: raw.length,
      page: 1,
      pageSize: raw.length || 10,
      totalPages: 1,
      hasPreviousPage: false,
      hasNextPage: false
    }
  }
  return raw
}
