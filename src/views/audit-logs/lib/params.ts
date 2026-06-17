/**
 * buildAuditLogQueryParams — single canonical function for constructing
 * AuditLog API query parameters.
 *
 * CRITICAL: This function is the ONLY place where filter state is translated
 * into API params. It is used by BOTH:
 *   - SSR page (page.tsx) — server-side, via raw searchParams
 *   - useAuditLogs hook   — client-side, via filter state
 *
 * This guarantees SSR and React Query produce byte-identical query strings,
 * eliminating hydration mismatches and divergent filter behavior.
 *
 * Param normalization rules:
 *   - Empty strings are stripped (never sent to API)
 *   - Page is always 1-based (URL/API convention)
 *   - PageSize defaults to DEFAULT_PAGE_SIZE
 *   - SortBy defaults to 'timestamp'
 *   - SortOrder defaults to 'desc'
 */

import { toUrlPage, DEFAULT_PAGE_SIZE } from '@/lib/pagination'
import type { AuditLogParams } from '../types/auditLog.types'

export interface BuildAuditLogParamsInput {

  /** 0-based page index (MUI convention). Converted to 1-based internally. */
  page: number
  pageSize: number
  searchTerm?: string
  userId?: string
  entityName?: string
  from?: string
  to?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
  isSuccess?: string // '' = all, 'true' = success only, 'false' = failed only
}

/**
 * Converts client-side filter state into a clean AuditLogParams object
 * ready to be passed to the API.
 *
 * Strips all empty/undefined values so the query string stays minimal.
 */
export function buildAuditLogQueryParams(input: BuildAuditLogParamsInput): AuditLogParams {
  const { page, pageSize, searchTerm, userId, entityName, from, to, isSuccess, sortBy = 'timestamp', sortOrder = 'desc' } = input

  const params: AuditLogParams = {
    Page: toUrlPage(page), // 0-based → 1-based
    PageSize: pageSize,
    SortBy: sortBy,
    SortOrder: sortOrder
  }

  // Only include filter params when they have a non-empty value.
  // This ensures SSR and client produce identical query strings.
  if (searchTerm) params.SearchTerm = searchTerm
  if (userId) params.userId = userId
  if (entityName) params.entityName = entityName
  if (from) params.from = from
  if (to) params.to = to
  if (isSuccess) params.isSuccess = isSuccess === 'true'

  return params
}

/**
 * Converts raw URL searchParams (from Next.js page.tsx) into
 * BuildAuditLogParamsInput, then delegates to buildAuditLogQueryParams.
 *
 * Used exclusively in the SSR page to ensure the server uses the
 * exact same param construction logic as the client.
 */
export function buildAuditLogQueryParamsFromUrl(
  sp: Record<string, string | string[] | undefined>,
  overrides: Partial<BuildAuditLogParamsInput> = {}
): AuditLogParams {
  const str = (key: string): string => (typeof sp[key] === 'string' && sp[key] !== '' ? (sp[key] as string) : '')

  // parsePage/parsePageSize are already 1-based from URL.
  // We convert to 0-based here so buildAuditLogQueryParams can convert back.
  // This round-trip is intentional — it keeps the single conversion path.
  const urlPage = (() => {
    const raw = sp.page

    if (typeof raw !== 'string' || raw === '') return 1
    const n = Number(raw)

    
return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1
  })()

  const urlPageSize = (() => {
    const raw = sp.pageSize

    if (typeof raw !== 'string' || raw === '') return DEFAULT_PAGE_SIZE
    const n = Number(raw)

    
return Number.isFinite(n) && n >= 1 ? Math.floor(n) : DEFAULT_PAGE_SIZE
  })()

  return buildAuditLogQueryParams({
    page: urlPage - 1, // URL is 1-based → convert to 0-based for the function
    pageSize: urlPageSize,
    searchTerm: str('SearchTerm'),
    userId: str('userId'),
    entityName: str('entityName'),
    from: str('from'),
    to: str('to'),
    isSuccess: str('isSuccess'),
    sortBy: str('SortBy') || 'timestamp',
    sortOrder: (str('SortOrder') as 'asc' | 'desc') || 'desc',
    ...overrides
  })
}
