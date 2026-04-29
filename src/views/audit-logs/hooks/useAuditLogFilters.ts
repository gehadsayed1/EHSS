'use client'

/**
 * useAuditLogFilters — manages filter state + URL sync.
 *
 * Single source of truth for all filter values.
 * Reads initial state from URL searchParams (deep-link support).
 * Writes back to URL on every change via router.replace (no full reload).
 *
 * Pagination resets to page 0 whenever any filter changes.
 *
 * PRODUCTION FIX (stale closure race condition):
 *   All state setters use a latestRef pattern — a useRef that is kept in sync
 *   with the latest state on every render. syncUrl always reads from the ref,
 *   never from stale useCallback closures.
 *
 *   Without this, rapid interactions (e.g. change filter then immediately change
 *   page size) could write stale filter values to the URL because useCallback
 *   dependency arrays update one render behind.
 */

import { useCallback, useRef, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { toUiPage, toUrlPage, parsePage, parsePageSize, DEFAULT_PAGE_SIZE } from '@/lib/pagination'
import type { AuditLogFilters } from '../types/auditLog.types'
import { EMPTY_FILTERS } from '../types/auditLog.types'

export interface AuditLogFilterState {
  filters: AuditLogFilters
  page: number // 0-based (MUI)
  pageSize: number
  setFilters: (f: AuditLogFilters) => void
  setPage: (p: number) => void
  setPageSize: (s: number) => void
  resetFilters: () => void
  hasActiveFilters: boolean
}

export function useAuditLogFilters(): AuditLogFilterState {
  const router = useRouter()
  const searchParams = useSearchParams()
  const sp = Object.fromEntries(searchParams)

  // ── Initial state from URL ──
  const [filters, setFiltersState] = useState<AuditLogFilters>(() => ({
    searchTerm: sp.SearchTerm ?? '',
    userId: sp.userId ?? '',
    entityName: sp.entityName ?? '',
    from: sp.from ?? '',
    to: sp.to ?? ''
  }))
  const [page, setPageState] = useState(() => toUiPage(parsePage(sp)))
  const [pageSize, setPageSizeState] = useState(() => parsePageSize(sp))

  // ── Latest-value refs — always current, never stale in callbacks ──
  // These are updated on every render so syncUrl always reads the true
  // current values regardless of when the callback was created.
  const filtersRef = useRef(filters)
  const pageRef = useRef(page)
  const pageSizeRef = useRef(pageSize)
  filtersRef.current = filters
  pageRef.current = page
  pageSizeRef.current = pageSize

  // ── URL sync helper ──
  // Reads exclusively from its explicit parameters — never from refs or closures.
  // This makes every call site explicit and prevents any ambiguity about which
  // values are being written to the URL.
  const syncUrl = useCallback(
    (nextFilters: AuditLogFilters, nextPage: number, nextPageSize: number) => {
      const params = new URLSearchParams()
      if (nextFilters.searchTerm) params.set('SearchTerm', nextFilters.searchTerm)
      if (nextFilters.userId) params.set('userId', nextFilters.userId)
      if (nextFilters.entityName) params.set('entityName', nextFilters.entityName)
      if (nextFilters.from) params.set('from', nextFilters.from)
      if (nextFilters.to) params.set('to', nextFilters.to)
      if (nextPage > 0) params.set('page', String(toUrlPage(nextPage)))
      if (nextPageSize !== DEFAULT_PAGE_SIZE) params.set('pageSize', String(nextPageSize))
      router.replace(`?${params.toString()}`, { scroll: false })
    },
    [router]
    // router is stable — Next.js router reference does not change between renders.
    // No other dependencies needed because all values come from explicit parameters.
  )

  // ── Setters — read latest values from refs, not from stale closures ──

  const setFilters = useCallback(
    (f: AuditLogFilters) => {
      setFiltersState(f)
      setPageState(0)
      // Use pageSizeRef.current — guaranteed to be the latest pageSize
      // even if pageSize changed in the same render cycle before this callback
      // was re-created.
      syncUrl(f, 0, pageSizeRef.current)
    },
    [syncUrl]
    // pageSizeRef is a ref — stable reference, no dependency needed.
  )

  const setPage = useCallback(
    (p: number) => {
      setPageState(p)
      // Use filtersRef and pageSizeRef — both guaranteed current.
      syncUrl(filtersRef.current, p, pageSizeRef.current)
    },
    [syncUrl]
  )

  const setPageSize = useCallback(
    (s: number) => {
      setPageSizeState(s)
      setPageState(0)
      // Use filtersRef — guaranteed current.
      syncUrl(filtersRef.current, 0, s)
    },
    [syncUrl]
  )

  const resetFilters = useCallback(() => {
    setFiltersState(EMPTY_FILTERS)
    setPageState(0)
    syncUrl(EMPTY_FILTERS, 0, pageSizeRef.current)
  }, [syncUrl])

  const hasActiveFilters =
    !!filters.searchTerm || !!filters.userId || !!filters.entityName || !!filters.from || !!filters.to

  return { filters, page, pageSize, setFilters, setPage, setPageSize, resetFilters, hasActiveFilters }
}
