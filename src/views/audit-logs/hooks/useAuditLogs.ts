'use client'

/**
 * useAuditLogs — React Query hook for paginated audit log list.
 *
 * Uses auditLogKeys.list() for stable, predictable cache keys.
 * Uses buildAuditLogQueryParams() to construct API params — the same
 * function used by the SSR page, guaranteeing identical server + client results.
 *
 * placeholderData keeps the previous page visible during pagination transitions.
 *
 * staleTime: 30s — data is considered fresh for 30 seconds.
 * refetchInterval: 30s — auto-poll every 30 seconds as a guaranteed fallback
 *   for when SignalR events are not pushed by the backend. This ensures the
 *   table always reflects current data without requiring a manual refresh.
 *   The interval is paused when the browser tab is hidden (refetchIntervalInBackground: false).
 */

import { useQuery } from '@tanstack/react-query'

import { getAuditLogs } from '../services/auditLog.api'
import { auditLogKeys } from '../lib/queryKeys'
import { buildAuditLogQueryParams } from '../lib/params'
import type { AuditLogPagedResponse } from '../types/auditLog.types'

/** Auto-refresh interval in ms. 30s keeps data current without hammering the API. */
export const AUDIT_LOG_POLL_INTERVAL = 30_000

export interface UseAuditLogsOptions {
  page: number // 0-based (MUI)
  pageSize: number
  searchTerm?: string
  userId?: string
  entityName?: string
  from?: string
  to?: string
  isSuccess?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
  enabled?: boolean
}

export function useAuditLogs(options: UseAuditLogsOptions) {
  const { enabled = true, ...filterOptions } = options

  // Build params through the shared factory — identical to SSR page construction
  const params = buildAuditLogQueryParams(filterOptions)

  return useQuery<AuditLogPagedResponse>({
    queryKey: auditLogKeys.list(params),
    queryFn: () => getAuditLogs(params),
    enabled,

    // Data is fresh for 30s — background refetch triggers after that.
    staleTime: 30_000,

    // Auto-poll every 30s — guaranteed fallback when SignalR doesn't push events.
    // React Query only fires this when the query is actively mounted and the
    // tab is visible, so it never runs in the background unnecessarily.
    refetchInterval: AUDIT_LOG_POLL_INTERVAL,
    refetchIntervalInBackground: false,

    // Keep previous page data visible while next page loads — no table flicker.
    placeholderData: prev => prev,
    refetchOnWindowFocus: true
  })
}
