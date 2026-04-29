'use client'

/**
 * useAuditLogs — React Query hook for paginated audit log list.
 *
 * Uses auditLogKeys.list() for stable, predictable cache keys.
 * Uses buildAuditLogQueryParams() to construct API params — the same
 * function used by the SSR page, guaranteeing identical server + client results.
 *
 * placeholderData keeps the previous page visible during pagination transitions.
 * staleTime: 60s — background refetch after 1 minute without blocking the UI.
 */

import { useQuery } from '@tanstack/react-query'
import { getAuditLogs } from '../services/auditLog.api'
import { auditLogKeys } from '../lib/queryKeys'
import { buildAuditLogQueryParams } from '../lib/params'
import type { AuditLogPagedResponse } from '../types/auditLog.types'

export interface UseAuditLogsOptions {
  page: number // 0-based (MUI)
  pageSize: number
  searchTerm?: string
  userId?: string
  entityName?: string
  from?: string
  to?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
  enabled?: boolean
}

export function useAuditLogs(options: UseAuditLogsOptions) {
  const { enabled = true, ...filterOptions } = options

  // Build params through the shared factory — identical to SSR page construction
  const params = buildAuditLogQueryParams(filterOptions)

  return useQuery<AuditLogPagedResponse>({
    // Stable key derived from the canonical params object
    queryKey: auditLogKeys.list(params),
    queryFn: () => getAuditLogs(params),
    enabled,
    staleTime: 60_000,
    // Keep previous page data visible while next page loads — no table flicker
    placeholderData: prev => prev,
    refetchOnWindowFocus: false
  })
}
