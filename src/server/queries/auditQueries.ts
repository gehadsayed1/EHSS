/**
 * Server-side audit data queries.
 */

import { serverFetch, buildQuery } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import type {
  AuditListResponse,
  AuditsParams,
  UserType,
  AuditType,
  AuditTemplatesResponse,
  AuditTemplateListItemDTO,
  AuditStatisticsResponse,
  AuditStatisticsApiResponse
} from '@/services/operations-safety-services/audits/types'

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
  return serverFetch<AuditType[]>(`/Audits/types`, {
    next: { tags: ['audit-types'] }
  })
}

/**
 * Fetch a paginated, filtered list of audit templates.
 */
export async function fetchAuditTemplates(params: any = {}): Promise<AuditTemplatesResponse> {
  const items = await serverFetch<AuditTemplateListItemDTO[]>(`/Audits/templates`, {
    next: { tags: [CACHE_TAGS.audits] }
  })

  const list = Array.isArray(items) ? items : []
  const page = params.Page ?? 1
  const pageSize = params.PageSize ?? 10
  const start = (page - 1) * pageSize
  const search = params.SearchTerm?.trim()?.toLowerCase()
  const filtered = search
    ? list.filter(item =>
        [item.name, item.nameAr, item.auditTypeName, item.auditTypeNameAr, item.description, item.descriptionAr]
          .filter(Boolean)
          .some(v => String(v).toLowerCase().includes(search))
      )
    : list

  return {
    items: filtered.slice(start, start + pageSize),
    totalCount: filtered.length,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(filtered.length / pageSize) || 1)
  }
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

  return serverFetch<any>(`/Audits/types/paged${query}`, {
    next: { tags: ['audit-types'] }
  })
}

/**
 * Server-side audit statistics prefetch.
 * Tagged with CACHE_TAGS.auditStatistics — 2-min revalidation.
 * Returns null gracefully on failure for SSR fallback.
 */
export async function fetchAuditStatistics(): Promise<AuditStatisticsResponse | null> {
  const res = await serverFetch<AuditStatisticsApiResponse>('/Audits/statistics', {
    next: { revalidate: 120, tags: [CACHE_TAGS.auditStatistics] }
  }).catch(() => null)

  return res?.data ?? null
}
