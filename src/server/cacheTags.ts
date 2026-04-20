/**
 * Canonical cache tag registry.
 *
 * ALL revalidateTag() calls in the codebase MUST use this file.
 * No magic strings allowed anywhere else.
 *
 * revalidateTag(tag) — single argument only. The two-argument profile form
 * requires cacheLife configuration and is not used in this project.
 *
 * Tag granularity:
 *   - List tags  (e.g. CACHE_TAGS.risks)        → invalidated on create/delete
 *   - Detail tags (e.g. CACHE_TAGS.riskById(id)) → invalidated on update of that record
 *   - Scoped tags (e.g. CACHE_TAGS.controlsByRisk(id)) → invalidated when controls of a risk change
 */

export const CACHE_TAGS = {
  // ── Risk domain ────────────────────────────────────────────────────────────
  /** Invalidate: create, delete, status change */
  risks: 'risks',
  /** Invalidate: update of a specific risk record */
  riskById: (id: string) => `risk-${id}`,

  // ── Controls domain ────────────────────────────────────────────────────────
  /** Invalidate: create, delete (standalone controls list) */
  controls: 'controls',
  /** Invalidate: update/verify of a specific control */
  controlById: (id: string) => `control-${id}`,
  /** Invalidate: create/delete of controls scoped to a risk (detail tab) */
  controlsByRisk: (riskId: string) => `controls-risk-${riskId}`,

  // ── Assessments domain ─────────────────────────────────────────────────────
  /** Invalidate: any assessment change */
  assessments: 'assessments',
  /** Invalidate: create/update/delete of assessments for a specific risk */
  assessmentsByRisk: (riskId: string) => `assessments-${riskId}`,

  // ── Reviews domain ─────────────────────────────────────────────────────────
  /** Invalidate: create/delete in the cross-risk monitoring view */
  reviews: 'reviews',
  /** Invalidate: create/delete of reviews for a specific risk */
  reviewsByRisk: (riskId: string) => `reviews-${riskId}`,

  // ── JSA domain ─────────────────────────────────────────────────────────────
  /** Invalidate: create, delete, approve */
  jsas: 'jsas',
  /** Invalidate: update of a specific JSA */
  jsaById: (id: string) => `jsa-${id}`,

  // ── Hazards domain ─────────────────────────────────────────────────────────
  /** Invalidate: create, delete */
  hazards: 'hazards',
  /** Invalidate: update of a specific hazard */
  hazardById: (id: string) => `hazard-${id}`,

  // ── Statistics ─────────────────────────────────────────────────────────────
  /** Invalidate: any mutation that changes aggregate counts */
  statistics: 'statistics'
} as const
