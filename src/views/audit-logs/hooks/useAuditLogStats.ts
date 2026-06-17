'use client'

/**
 * useAuditLogStats — React Query hook for audit log statistics.
 *
 * ISOLATION GUARANTEE:
 *   Uses auditLogKeys.stats() — a key completely separate from auditLogKeys.list().
 *   This means:
 *     - Stats NEVER refetch when the table filters or pagination change
 *     - Stats NEVER invalidate the list cache
 *     - Stats have their own independent staleTime (5 minutes)
 *
 * Stats are only re-fetched when the date range (from/to) changes,
 * which is an explicit user action, not a side effect of table interaction.
 */

import { useQuery } from '@tanstack/react-query'

import { getAuditLogStatistics } from '../services/auditLog.api'
import { auditLogKeys } from '../lib/queryKeys'
import type { AuditLogStatistics } from '../types/auditLog.types'

export interface UseAuditLogStatsOptions {
  from?: string
  to?: string
  enabled?: boolean
}

export function useAuditLogStats(options: UseAuditLogStatsOptions = {}) {
  const { from, to, enabled = true } = options

  // Normalize empty strings to undefined so the key is stable
  const normalizedFrom = from || undefined
  const normalizedTo = to || undefined

  return useQuery<AuditLogStatistics>({
    // Isolated key — completely independent from list keys
    queryKey: auditLogKeys.stats({ from: normalizedFrom, to: normalizedTo }),
    queryFn: () => getAuditLogStatistics(normalizedFrom, normalizedTo),
    enabled,
    staleTime: 5 * 60_000, // 5 minutes — stats are stable, not per-interaction
    refetchOnWindowFocus: false
  })
}
