/**
 * Server-side audit log queries.
 * Used by Server Components only — do NOT import in 'use client' files.
 *
 * Audit logs are append-only — the SSR cache is tagged but never actively
 * invalidated by mutations in this app. revalidate: 0 ensures the first
 * page load always reflects the latest data.
 */

import { serverFetch, buildQuery } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import type { AuditLogPagedResponse, AuditLogParams } from '@/views/audit-logs/types/auditLog.types'

/**
 * Fetch the first page of audit logs for SSR.
 * Passes searchParams from the URL so deep-linked filtered URLs
 * render the correct data on first load.
 */
export async function fetchAuditLogs(params: AuditLogParams = {}): Promise<AuditLogPagedResponse> {
  const query = buildQuery({
    Page: params.Page,
    PageSize: params.PageSize,
    SortBy: params.SortBy ?? 'timestamp',
    SortOrder: params.SortOrder ?? 'desc',
    ...(params.SearchTerm && { SearchTerm: params.SearchTerm }),
    ...(params.userId && { userId: params.userId }),
    ...(params.entityName && { entityName: params.entityName }),
    ...(params.from && { from: params.from }),
    ...(params.to && { to: params.to }),
    ...(params.isSuccess !== undefined && { isSuccess: params.isSuccess })
  })

  return serverFetch<AuditLogPagedResponse>(`/AuditLogs${query}`, {
    next: {
      revalidate: 0, // always fresh — audit logs are user-specific
      tags: [CACHE_TAGS.auditLogs]
    }
  })
}
