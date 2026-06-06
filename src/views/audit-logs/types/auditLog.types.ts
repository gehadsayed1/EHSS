/**
 * Audit Log module — canonical type definitions.
 *
 * All types in this file are derived from the backend API contract.
 * Do NOT import these from outside the audit-logs module.
 */

// ─── Core entity ──────────────────────────────────────────────────────────────

export interface AuditLog {
  id: string
  userId: string
  userName: string
  action: string
  entityName: string
  entityId: string | null
  oldValues: string | null
  newValues: string | null
  ipAddress: string
  userAgent: string
  isSuccess: boolean
  errorMessage: string | null
  timestamp: string
}

// ─── Paged response ───────────────────────────────────────────────────────────

export interface AuditLogPagedResponse {
  items: AuditLog[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

// ─── Query params ─────────────────────────────────────────────────────────────

export interface AuditLogParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: 'asc' | 'desc'
  SearchTerm?: string
  userId?: string
  entityName?: string
  from?: string // ISO datetime
  to?: string // ISO datetime
  isSuccess?: boolean
}

// ─── Statistics ───────────────────────────────────────────────────────────────

/**
 * One row in the statistics array — per-action breakdown.
 * Field names match the actual API response exactly.
 */
export interface AuditLogActionStat {
  action: string
  count: number
  successCount: number
  failedCount: number
}

/**
 * Response shape for GET /AuditLogs/statistics
 * Verified against live API: 2026-04-29
 */
export interface AuditLogStatistics {
  totalLogs: number
  periodFrom: string // ISO datetime — start of the tracked period
  periodTo: string // ISO datetime — end of the tracked period
  statistics: AuditLogActionStat[] // per-action breakdown
}

// ─── Filter state (client-side) ───────────────────────────────────────────────

export interface AuditLogFilters {
  searchTerm: string
  userId: string
  entityName: string
  from: string
  to: string
  isSuccess: string // '' = all, 'true' = success only, 'false' = failed only
}

export const EMPTY_FILTERS: AuditLogFilters = {
  searchTerm: '',
  userId: '',
  entityName: '',
  from: '',
  to: '',
  isSuccess: ''
}

// ─── Real-time (SignalR) ──────────────────────────────────────────────────────

/**
 * SignalR connection status for the Audit Log module.
 * Kept here (not in the hook file) to avoid circular imports between
 * the hook and the Redux slice.
 */
export type RealtimeConnectionStatus = 'connecting' | 'connected' | 'reconnecting' | 'disconnected'
