'use client'

/**
 * useAuditLogTranslations — presentation-layer translation hook.
 *
 * LAYER BOUNDARY RULES (non-negotiable):
 *   ✔ Used ONLY in UI components (table, filters, stats, modal, export, container)
 *   ✗ NEVER imported in: hooks, services, params, queryKeys, Redux slices, api files
 *
 * Returns the `auditLogs` subtree from the active dictionary.
 * Falls back to English strings if a key is missing — no crashes on partial translations.
 *
 * Translation does NOT affect:
 *   - React Query keys (params are always language-agnostic)
 *   - API payloads (filter values, sort params, entity names)
 *   - Redux state
 *   - URL parameters
 */

import { useDictionary } from '@/contexts/DictionaryContext'

// ─── Fallback strings (English) ───────────────────────────────────────────────
// Used when a dictionary key is missing. Prevents blank UI on partial translations.
const FALLBACK = {
  page: {
    title: 'Activity Logs',
    subtitle: 'Full audit trail of system actions and user activity'
  },
  table: {
    columns: {
      timestamp: 'Timestamp',
      user: 'User',
      action: 'Action',
      entity: 'Entity',
      entityId: 'Entity ID',
      ipAddress: 'IP Address',
      status: 'Status',
      detail: 'Detail'
    },
    empty: 'No audit logs found',
    tooltips: { viewDetail: 'View details' }
  },
  filters: {
    title: 'Filters',
    search: 'Search',
    searchPlaceholder: 'Search by user, action, entity…',
    userId: 'User ID',
    userIdPlaceholder: 'Filter by user ID',
    entity: 'Entity',
    entityPlaceholder: 'e.g. Risk, Incident',
    from: 'From',
    to: 'To',
    status: 'Status',
    statusAll: 'All',
    statusSuccess: 'Success',
    statusFailed: 'Failed',
    clearAll: 'Clear all',
    refresh: 'Refresh',
    results: 'results',
    result: 'result',
    chips: { search: 'Search', user: 'User', entity: 'Entity', from: 'From', to: 'To', status: 'Status' }
  },
  stats: {
    totalLogs: 'Total Logs',
    todayLogs: "Today's Logs",
    uniqueUsers: 'Unique Users',
    success: 'Success',
    failed: 'Failed',
    successRate: '{rate}% success rate',
    actionDistribution: 'Action Distribution',
    errorLoading: 'Statistics could not be loaded.'
  },
  modal: {
    title: 'Audit Log Detail',
    fields: {
      logId: 'Log ID',
      timestamp: 'Timestamp',
      user: 'User',
      status: 'Status',
      action: 'Action',
      entity: 'Entity',
      ipAddress: 'IP Address',
      userAgent: 'User Agent',
      oldValues: 'Old Values',
      newValues: 'New Values'
    },
    status: { success: 'Success', failed: 'Failed' },
    close: 'Close',
    errorLoading: 'Failed to load log details. Please try again.'
  },
  export: {
    button: 'Export CSV',
    loading: 'Exporting…',
    tooltip: 'Export current view as CSV'
  },
  banner: {
    newLogs: '{count} new log recorded. Click Refresh to load them.',
    newLogsPlural: '{count} new logs recorded. Click Refresh to load them.',
    refresh: 'Refresh'
  },
  errors: {
    loadFailed: 'Failed to load audit logs. Please try again.',
    refreshFailed: 'Failed to refresh audit logs.'
  },
  header: {
    showStats: 'Show Stats',
    hideStats: 'Hide Stats'
  }
} as const

export type AuditLogTranslations = typeof FALLBACK

export function useAuditLogTranslations(): AuditLogTranslations {
  const dictionary = useDictionary()

  // Merge dictionary values over fallback — missing keys fall back gracefully.
  // Type cast is safe: the dictionary shape matches the fallback shape exactly.
  const t = (dictionary as any)?.auditLogs

  if (!t) return FALLBACK

  return {
    page: { ...FALLBACK.page, ...t.page },
    table: {
      ...FALLBACK.table,
      ...t.table,
      columns: { ...FALLBACK.table.columns, ...t.table?.columns },
      tooltips: { ...FALLBACK.table.tooltips, ...t.table?.tooltips }
    },
    filters: {
      ...FALLBACK.filters,
      ...t.filters,
      chips: { ...FALLBACK.filters.chips, ...t.filters?.chips }
    },
    stats: { ...FALLBACK.stats, ...t.stats },
    modal: {
      ...FALLBACK.modal,
      ...t.modal,
      fields: { ...FALLBACK.modal.fields, ...t.modal?.fields },
      status: { ...FALLBACK.modal.status, ...t.modal?.status }
    },
    export: { ...FALLBACK.export, ...t.export },
    banner: { ...FALLBACK.banner, ...t.banner },
    errors: { ...FALLBACK.errors, ...t.errors },
    header: { ...FALLBACK.header, ...t.header }
  }
}
