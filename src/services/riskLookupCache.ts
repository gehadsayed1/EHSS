/**
 * riskLookupCache.ts
 *
 * Shared in-memory cache for risk lookup data (id, title, riskNumber).
 * Used by components that need to resolve riskId → display name without
 * triggering a full getRisks() fetch on every render.
 *
 * Consumers:
 *   - HazardListTable  (enriches hazard rows with linked risk names)
 *   - LinkedRiskCell   (populates the risk autocomplete dropdown)
 *   - ControlModal     (risk selector dropdown)
 *   - LinkControlToRiskDialog (risk selector dropdown)
 *
 * Rules:
 *   - In-memory only — no SSR dependency, no persistence
 *   - Scoped per browser session (cleared on page reload)
 *   - TTL: 2 minutes — stale after mutations but acceptable for lookups
 *   - All consumers share the same cache instance via module singleton
 *
 * TODO (Backend DTO gap):
 *   HazardListTable enrichment (riskTitle/riskNumber on hazard rows) should
 *   be resolved by including these fields in the backend hazard list response.
 *   Once that is done, the enrichment call in HazardListTable can be removed
 *   and this cache will only be needed for dropdown selectors.
 */

import { getRisks } from '@/services/riskService'
import type { RiskListItemDTO } from '@/services/riskService'

// ─── Cache state ──────────────────────────────────────────────────────────────

let _cache: RiskListItemDTO[] | null = null
let _cacheTs = 0
let _inflight: Promise<RiskListItemDTO[]> | null = null
const CACHE_TTL_MS = 120_000 // 2 minutes

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Get all risks as a flat list, using the shared cache.
 * Multiple concurrent callers during the same render cycle will share
 * a single in-flight request (promise deduplication).
 */
export async function getRiskLookup(): Promise<RiskListItemDTO[]> {
  if (_cache && Date.now() - _cacheTs < CACHE_TTL_MS) return _cache

  // Deduplicate concurrent calls — return the same promise if already in flight
  if (_inflight) return _inflight

  _inflight = getRisks({ Page: 1, PageSize: 500 })
    .then(res => {
      _cache = res.items ?? []
      _cacheTs = Date.now()
      return _cache
    })
    .finally(() => {
      _inflight = null
    })

  return _inflight
}

/**
 * Build a Map<riskId, RiskListItemDTO> from the cached list.
 * Useful for O(1) lookups when enriching a list of items.
 */
export async function getRiskLookupMap(): Promise<Map<string, RiskListItemDTO>> {
  const risks = await getRiskLookup()
  return new Map(risks.map(r => [r.id, r]))
}

/**
 * Invalidate the cache after a mutation that changes risk data.
 * Call this after createRiskAction / deleteRiskAction / updateRiskAction
 * if the component needs fresh lookup data immediately.
 */
export function invalidateRiskLookupCache(): void {
  _cache = null
  _cacheTs = 0
  _inflight = null
}
