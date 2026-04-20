/**
 * Unified pagination utilities for the Risk Management module.
 *
 * CONTRACT:
 *   URL / SSR  → 1-based  (page=1 is the first page)
 *   UI / MUI   → 0-based  (page=0 is the first page)
 *
 * RULES:
 *   - NEVER write inline `page + 1` or `page - 1` in any component.
 *   - NEVER hardcode `Page: 1` or `PageSize: 10` in SSR pages.
 *   - ALL conversions go through this file.
 *
 * Consumers:
 *   - All listing table components (client-side state init + URL sync)
 *   - All SSR listing pages (searchParams → query params)
 */

// ─── Defaults ─────────────────────────────────────────────────────────────────

export const DEFAULT_PAGE = 1 // 1-based, used in URL and SSR
export const DEFAULT_PAGE_SIZE = 10

// ─── Conversion helpers ───────────────────────────────────────────────────────

/**
 * Convert a 1-based URL page number to a 0-based MUI table index.
 *
 * toUiPage(1) → 0   (first page)
 * toUiPage(3) → 2
 * toUiPage(0) → 0   (guard against invalid input)
 */
export function toUiPage(urlPage: number): number {
  return Math.max(0, urlPage - 1)
}

/**
 * Convert a 0-based MUI table index to a 1-based URL page number.
 *
 * toUrlPage(0) → 1   (first page)
 * toUrlPage(2) → 3
 */
export function toUrlPage(uiPage: number): number {
  return uiPage + 1
}

// ─── searchParams parsers ─────────────────────────────────────────────────────

type RawParams = Record<string, string | string[] | undefined>

/**
 * Safely parse the `page` query param from URL searchParams.
 * Returns a 1-based page number. Falls back to DEFAULT_PAGE (1).
 *
 * Usage in SSR pages:
 *   Page: parsePage(params)
 *
 * Usage in client table init:
 *   useState(() => toUiPage(parsePage(Object.fromEntries(searchParams))))
 */
export function parsePage(params: RawParams): number {
  const raw = params.page
  if (typeof raw !== 'string' || raw === '') return DEFAULT_PAGE
  const n = Number(raw)
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : DEFAULT_PAGE
}

/**
 * Safely parse the `pageSize` query param from URL searchParams.
 * Falls back to DEFAULT_PAGE_SIZE (10).
 *
 * Usage in SSR pages:
 *   PageSize: parsePageSize(params)
 *
 * Usage in client table init:
 *   useState(() => parsePageSize(Object.fromEntries(searchParams)))
 */
export function parsePageSize(params: RawParams): number {
  const raw = params.pageSize
  if (typeof raw !== 'string' || raw === '') return DEFAULT_PAGE_SIZE
  const n = Number(raw)
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : DEFAULT_PAGE_SIZE
}

/**
 * Build a URLSearchParams string from the current table state.
 * Omits page=1 and pageSize=10 to keep URLs clean.
 *
 * Usage in URL sync effects:
 *   const qs = buildPageParams({ page, pageSize, ...otherFilters })
 *   router.replace(`?${qs}`, { scroll: false })
 */
export function buildPageParams(uiPage: number, pageSize: number, extra: Record<string, string> = {}): string {
  const params = new URLSearchParams(extra)
  // Only write page to URL when not on the first page (keeps URLs clean)
  if (uiPage > 0) params.set('page', String(toUrlPage(uiPage)))
  if (pageSize !== DEFAULT_PAGE_SIZE) params.set('pageSize', String(pageSize))
  return params.toString()
}
