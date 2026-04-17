/**
 * JSAS Mapper
 *
 * Translates between API wire types (jsaService.ts) and the internal domain
 * model (types/jsa/index.ts).
 *
 * Rules:
 *  - Does NOT change the API contract or request/response structure.
 *  - Does NOT store or expose flattened hazardIds / controlIds.
 *  - Hazard and control data remain inside the step structure (not top-level).
 *  - Computed helpers (risk summaries) are runtime-only — never persisted.
 */

import type { JSAResponse, JSAStepResponse, JSACreateData, JSAUpdateData, JSAStepData } from '@/services/jsaService'
import type { JSAAggregate, JSAStep, JSARiskSummary, JSAStepRiskSummary } from '@/types/jsa/index'
import { JSATaskStatus, RiskLevel } from '@/types/jsa/index'
import { calcRiskScore, calcRiskLevel } from '@/utils/riskCalculation'

// ---------------------------------------------------------------------------
// Wire → Domain
// ---------------------------------------------------------------------------

/**
 * Maps a single API step response to the domain JSAStep entity.
 * Hazard and control descriptions are wrapped in reference types so the
 * domain model is explicit about their intent (references, not master data).
 */
export function mapStepResponseToDomain(wire: JSAStepResponse): JSAStep {
  return {
    id: wire.id,
    jsaId: wire.jsaId,
    sequence: wire.sequence,
    description: wire.description,
    hazardRef: { description: wire.hazards ?? '' },
    controlRef: { description: wire.controls ?? '' },
    likelihoodLevel: wire.likelihoodLevel,
    severityLevel: wire.severityLevel,
    riskScore: wire.riskScore,
    riskLevel: wire.riskLevel as RiskLevel | undefined
  }
}

/**
 * Maps a full API JSAResponse to the internal JSAAggregate domain model.
 * The wire field `title` maps to domain `taskName` to align with the
 * backend's conceptual model (a JSA describes a task).
 */
export function mapJSAResponseToDomain(wire: JSAResponse): JSAAggregate {
  return {
    id: wire.id,
    taskName: wire.title,
    taskNameAr: wire.titleAr,
    description: wire.description,
    descriptionAr: wire.descriptionAr,
    activity: wire.activity,
    activityAr: wire.activityAr,
    locationId: wire.location,
    departmentId: wire.departmentId,
    departmentName: wire.departmentName,
    status: wire.status as JSATaskStatus,
    statusName: wire.statusName,
    approvedByName: wire.approvedByName,
    approvedAt: wire.approvedAt,
    expiryDate: wire.expiryDate,
    createdByName: wire.createdByName,
    createdAt: wire.createdAt,
    updatedAt: wire.updatedAt,
    steps: (wire.steps ?? []).map(mapStepResponseToDomain)
  }
}

// ---------------------------------------------------------------------------
// Domain → Wire (for create / update payloads)
// ---------------------------------------------------------------------------

/**
 * Maps a domain JSAStep back to the wire JSAStepData shape for API submission.
 * Sequence is re-assigned by the caller to ensure correct ordering.
 */
export function mapDomainStepToWire(step: JSAStep, sequence: number): JSAStepData {
  return {
    sequence,
    description: step.description,
    hazards: step.hazardRef.description,
    controls: step.controlRef.description,
    likelihoodLevel: step.likelihoodLevel,
    severityLevel: step.severityLevel
  }
}

/**
 * Maps a JSAAggregate domain object to a JSACreateData wire payload.
 * Steps are re-sequenced (1-based) to guarantee correct ordering.
 */
export function mapDomainToCreatePayload(domain: Omit<JSAAggregate, 'id'>): JSACreateData {
  return {
    title: domain.taskName,
    titleAr: domain.taskNameAr,
    description: domain.description,
    descriptionAr: domain.descriptionAr,
    activity: domain.activity,
    activityAr: domain.activityAr,
    location: domain.locationId,
    departmentId: domain.departmentId,
    expiryDate: domain.expiryDate,
    steps: domain.steps.map((s, i) => mapDomainStepToWire(s, i + 1))
  }
}

/**
 * Maps a JSAAggregate domain object to a JSAUpdateData wire payload.
 */
export function mapDomainToUpdatePayload(domain: JSAAggregate): JSAUpdateData {
  return {
    id: domain.id,
    ...mapDomainToCreatePayload(domain)
  }
}

// ---------------------------------------------------------------------------
// Runtime-computed helpers (NOT persisted, NOT sent to API)
// Prepared for future Risk Scoring Engine integration.
// ---------------------------------------------------------------------------

/**
 * Computes the risk summary for a single step at runtime.
 * Uses the same formula as the backend: (likelihood+1) × (severity+1).
 */
export function computeStepRiskSummary(step: JSAStep): JSAStepRiskSummary {
  const score = calcRiskScore(step.likelihoodLevel, step.severityLevel)
  const level = calcRiskLevel(score)

  return {
    stepSequence: step.sequence,
    riskScore: score,
    riskLevel: level,
    // A step currently holds one hazard reference (free-text); treat as 1 if non-empty
    hazardCount: step.hazardRef.description.trim() ? 1 : 0,
    // A step currently holds one control reference (free-text); treat as 1 if non-empty
    controlCount: step.controlRef.description.trim() ? 1 : 0
  }
}

/**
 * Computes the aggregate risk summary for an entire JSAS at runtime.
 * This is the integration point for the future Risk Scoring Engine.
 *
 * NOT persisted. NOT exposed in API responses unless explicitly added to a DTO.
 */
export function computeJSARiskSummary(aggregate: JSAAggregate): JSARiskSummary {
  const stepSummaries = aggregate.steps.map(computeStepRiskSummary)

  const totalHazards = stepSummaries.reduce((sum, s) => sum + s.hazardCount, 0)
  const totalControls = stepSummaries.reduce((sum, s) => sum + s.controlCount, 0)

  const overallRiskLevel =
    stepSummaries.length > 0
      ? stepSummaries.reduce((max, s) => (s.riskLevel > max ? s.riskLevel : max), RiskLevel.Low)
      : RiskLevel.Low

  const averageRiskScore =
    stepSummaries.length > 0
      ? Math.round(stepSummaries.reduce((sum, s) => sum + s.riskScore, 0) / stepSummaries.length)
      : 0

  return {
    totalHazards,
    totalControls,
    stepSummaries,
    overallRiskLevel,
    averageRiskScore
  }
}
