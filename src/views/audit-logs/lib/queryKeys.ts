/**
 * auditLogKeys — canonical query key factory for the Audit Logs module.
 *
 * CRITICAL: Every useQuery call in this module MUST use these keys.
 * No inline string arrays. No magic strings.
 *
 * Key hierarchy:
 *   all                          → ['auditLogs']
 *   lists                        → ['auditLogs', 'list']
 *   list(params)                 → ['auditLogs', 'list', params]
 *   stats()                      → ['auditLogs', 'stats']
 *   stats({ from, to })          → ['auditLogs', 'stats', { from, to }]
 *   detail(id)                   → ['auditLogs', 'detail', id]
 *   recent(count)                → ['auditLogs', 'recent', count]
 *
 * Benefits:
 *   - Stable cache entries — same params always produce the same key
 *   - Predictable invalidation — invalidate('auditLogs') clears everything
 *   - No duplicate cache entries from key typos
 *   - TypeScript-enforced — wrong key shape is a compile error
 */

import type { AuditLogParams } from '../types/auditLog.types'

export const auditLogKeys = {
  /** Root key — invalidates the entire audit log cache */
  all: ['auditLogs'] as const,

  /** Parent key for all list queries */
  lists: () => [...auditLogKeys.all, 'list'] as const,

  /**
   * Specific list query key.
   * params must be the output of buildAuditLogQueryParams — never raw filter state.
   */
  list: (params: AuditLogParams) => [...auditLogKeys.lists(), params] as const,

  /** Parent key for all stats queries */
  statsAll: () => [...auditLogKeys.all, 'stats'] as const,

  /**
   * Specific stats query key.
   * Isolated from list keys — stats refetch does NOT trigger list refetch.
   */
  stats: (params: { from?: string; to?: string }) => [...auditLogKeys.statsAll(), params] as const,

  /**
   * Single log detail key.
   * Cached independently — opening a modal does NOT invalidate the list.
   */
  detail: (id: string) => [...auditLogKeys.all, 'detail', id] as const,

  /** Recent logs widget key */
  recent: (count: number) => [...auditLogKeys.all, 'recent', count] as const
} as const
