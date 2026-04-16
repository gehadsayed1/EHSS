/**
 * JSAS Domain Model
 *
 * Represents the Job Safety Analysis System aggregate root and its entities.
 * This is the internal domain model — it does NOT change the API contract.
 *
 * API wire types remain in src/services/jsaService.ts.
 * Mapping between wire types and domain model lives in src/services/jsaMapper.ts.
 */

import { JSATaskStatus, LikelihoodLevel, SeverityLevel, RiskLevel } from '@/types/risk/enums'

// Re-export enums used by JSAS consumers so they only need one import
export { JSATaskStatus, LikelihoodLevel, SeverityLevel, RiskLevel }

// ---------------------------------------------------------------------------
// Hazard Reference
//
// A JSAS step references hazards by free-text description (current API).
// When the backend evolves to reference hazard records by id, only this type
// and the mapper need to change — no view code changes required.
// ---------------------------------------------------------------------------

/**
 * Represents a hazard as referenced inside a JSAS step.
 * Currently the API stores hazards as a free-text string per step.
 * This type wraps that string so the domain model is explicit about intent.
 *
 * Future: add `hazardId?: string` here when backend supports id-based linking.
 */
export interface JSAHazardReference {
  /** Free-text hazard description (maps to JSAStepData.hazards) */
  description: string
}

/**
 * Represents a control measure as referenced inside a JSAS step.
 * Controls are resolved through the hazard relationship.
 * Currently stored as free-text per step.
 *
 * Future: add `controlId?: string` here when backend supports id-based linking.
 */
export interface JSAControlReference {
  /** Free-text control description (maps to JSAStepData.controls) */
  description: string
}

// ---------------------------------------------------------------------------
// Step Entity
// ---------------------------------------------------------------------------

/**
 * A single step in a JSAS workflow.
 * Steps are ordered by `sequence` and each carries hazard + control references.
 */
export interface JSAStep {
  /** Stable backend id — undefined for unsaved (new) steps */
  id?: string
  /** Parent JSAS id — undefined for unsaved steps */
  jsaId?: string
  /** 1-based display order */
  sequence: number
  /** Step description (EN) */
  description: string
  /**
   * Hazard reference for this step.
   * Source of truth is the Hazards module; JSAS only holds a reference.
   * NOT duplicated — resolved at service layer only when needed.
   */
  hazardRef: JSAHazardReference
  /**
   * Control reference for this step.
   * Controls are resolved through hazard relationships.
   * NOT directly owned by JSAS.
   */
  controlRef: JSAControlReference
  /** Likelihood level enum value */
  likelihoodLevel: LikelihoodLevel
  /** Severity level enum value */
  severityLevel: SeverityLevel
  /**
   * Risk score as returned by the backend (likelihood+1) × (severity+1).
   * Undefined for new (unsaved) steps — use jsaComputeStepRiskScore() instead.
   */
  riskScore?: number
  /**
   * Risk level bucket as returned by the backend.
   * Undefined for new (unsaved) steps — use jsaComputeStepRiskLevel() instead.
   */
  riskLevel?: RiskLevel
}

// ---------------------------------------------------------------------------
// JSAS Aggregate Root
// ---------------------------------------------------------------------------

/**
 * JSAS Aggregate Root — the top-level domain object.
 *
 * Naming aligns with the backend model:
 *   taskName / taskNameAr  →  title / titleAr on the wire
 *   locationId             →  location (free-text) on the wire
 *
 * Audit fields (createdAt, updatedAt, createdByName) are read-only and
 * come from the API response only.
 */
export interface JSAAggregate {
  /** Stable backend id */
  id: string
  /** Task name / title (EN) — maps to wire field `title` */
  taskName: string
  /** Task name (AR) — maps to wire field `titleAr` */
  taskNameAr: string
  /** Description (EN) */
  description: string
  /** Description (AR) */
  descriptionAr: string
  /** Activity label (EN) */
  activity: string
  /** Activity label (AR) */
  activityAr: string
  /** Physical location (free-text) — maps to wire field `location` */
  locationId: string
  /** Department reference id */
  departmentId: string
  /** Resolved department display name (read-only, from API) */
  departmentName?: string
  /** Workflow status */
  status: JSATaskStatus
  /** Human-readable status label (read-only, from API) */
  statusName?: string
  /** Approval metadata (read-only, from API) */
  approvedByName?: string
  approvedAt?: string
  /** Optional expiry date (ISO string) */
  expiryDate?: string
  /** Audit fields (read-only, from API) */
  createdByName?: string
  createdAt?: string
  updatedAt?: string
  /** Ordered list of steps — the core of the aggregate */
  steps: JSAStep[]
}

// ---------------------------------------------------------------------------
// Runtime-computed helpers (NOT persisted, NOT in API response)
//
// These are computed at the mapper/service layer for UI consumption and
// future Risk Scoring Engine integration.
// ---------------------------------------------------------------------------

/**
 * Computed risk summary for a single JSAS step.
 * Derived at runtime — never stored in DB or sent to API.
 */
export interface JSAStepRiskSummary {
  stepSequence: number
  /** Computed score: (likelihood+1) × (severity+1) */
  riskScore: number
  riskLevel: RiskLevel
  /** Number of hazard references on this step (currently 0 or 1 per step) */
  hazardCount: number
  /** Number of control references on this step (currently 0 or 1 per step) */
  controlCount: number
}

/**
 * Computed aggregate risk summary for an entire JSAS.
 * Derived at runtime — never stored in DB or sent to API.
 * Prepared for future Risk Scoring Engine integration.
 */
export interface JSARiskSummary {
  /** Total number of hazard references across all steps */
  totalHazards: number
  /** Total number of control references across all steps */
  totalControls: number
  /** Per-step breakdown */
  stepSummaries: JSAStepRiskSummary[]
  /** Highest risk level found across all steps */
  overallRiskLevel: RiskLevel
  /** Average risk score across all steps (0 if no steps) */
  averageRiskScore: number
}
