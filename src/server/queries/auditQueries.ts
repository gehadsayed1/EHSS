/**
 * Server-side audit data queries.
 */

import { serverFetch, buildQuery } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import type { AuditListResponse, AuditsParams, UserType, AuditType, AuditTemplatesResponse } from '@/services/operations-safety-services/audits/types'

export type { AuditListResponse, AuditsParams, UserType }

/**
 * Fetch a paginated, filtered list of audits.
 */
export async function fetchAudits(params: AuditsParams = {}): Promise<AuditListResponse> {
  const query = buildQuery({
    Page: params.Page,
    PageSize: params.PageSize,
    SearchTerm: params.SearchTerm,
    status: params.status,
    executorId: params.executorId,
    from: params.from,
    to: params.to
  })

  return serverFetch<AuditListResponse>(`/Audits/paged${query}`, {
    next: { tags: [CACHE_TAGS.audits] }
  })
}

/**
 * Fetch all auditors (for now using the same inspector endpoint or general users if needed).
 */
export async function fetchAuditors(): Promise<UserType[]> {
  // Assuming there is a similar endpoint for auditors or using inspectors as they often overlap
  return serverFetch<UserType[]>(`/Users/get-inspector-users`, {
    next: { tags: [CACHE_TAGS.auditors] }
  })
}

/**
 * Fetch all audit types for lookup.
 */
export async function fetchAuditTypes(): Promise<AuditType[]> {
  return serverFetch<AuditType[]>(`/AuditTypes`, {
    next: { tags: ['audit-types'] }
  })
}

/**
 * Fetch a paginated, filtered list of audit templates.
 */
export async function fetchAuditTemplates(params: any = {}): Promise<AuditTemplatesResponse> {
  const query = buildQuery({
    Page: params.Page,
    PageSize: params.PageSize,
    SearchTerm: params.SearchTerm
  })

  return serverFetch<AuditTemplatesResponse>(`/AuditTemplates/paged${query}`, {
    next: { tags: [CACHE_TAGS.audits] }
  })
}

/**
 * Fetch paged audit types (for management).
 */
export async function fetchAuditTypesPaged(params: any = {}): Promise<any> {
  const query = buildQuery({
    Page: params.Page,
    PageSize: params.PageSize,
    SearchTerm: params.SearchTerm
  })

  return serverFetch<any>(`/AuditTypes/paged${query}`, {
    next: { tags: ['audit-types'] }
  })
}
