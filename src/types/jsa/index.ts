/**
 * JSAS Domain Model
 *
 * Internal domain model — does NOT change the API contract.
 * API wire types live in src/services/jsaService.ts.
 * Mapping lives in src/services/jsaMapper.ts.
 */

import { JSATaskStatus, RiskLevel } from '@/types/risk/enums'

export { JSATaskStatus, RiskLevel }

// ---------------------------------------------------------------------------
// Hazard & Control references
// Source of truth is the Hazards module. JSAS holds references only.
// ---------------------------------------------------------------------------

export interface JSAControlReference {
  id: string
  controlType: number
  controlTypeName: string
  description: string
  descriptionAr: string
  requiredPPE: string[]
}

export interface JSAHazardReference {
  id: string
  hazardType: string
  hazardTypeAr: string
  description: string
  descriptionAr: string
  /** Controls resolved through this hazard — NOT owned by JSAS */
  controls: JSAControlReference[]
  /** Inherent risk severity from latest RiskAssessment */
  inherentLikelihood?: number | null
  inherentSeverity?: number | null
  inherentRiskRating?: number | null
  inherentRiskLevel?: string | null
  /** Residual risk severity from latest RiskAssessment */
  residualLikelihood?: number | null
  residualSeverity?: number | null
  residualRiskRating?: number | null
  residualRiskLevel?: string | null
}

// ---------------------------------------------------------------------------
// Step Entity
// ---------------------------------------------------------------------------

export interface JSAStep {
  id: string
  /** 1-based display order */
  stepNumber: number
  description: string
  descriptionAr: string
  /**
   * Hazard references for this step.
   * JSAS references existing hazard records by id.
   * Master data lives in the Hazards module.
   */
  hazards: JSAHazardReference[]
}

// ---------------------------------------------------------------------------
// JSAS Aggregate Root
// ---------------------------------------------------------------------------

export interface JSAAggregate {
  id: string
  jsaNumber: string
  taskName: string
  taskNameAr: string
  locationId: string | null
  locationName: string | null
  departmentId: string | null
  departmentName: string | null
  status: JSATaskStatus
  statusName: string
  statusColor: string
  approvedById: string | null
  approvedByName: string | null
  approvedAt: string | null
  expiryDate: string | null
  steps: JSAStep[]
  createdById: string
  createdByName: string
  createdAt: string
  updatedAt: string | null
}

// ---------------------------------------------------------------------------
// Runtime-computed helpers — NOT persisted, NOT in API response
// ---------------------------------------------------------------------------

export interface JSAStepRiskSummary {
  stepNumber: number
  hazardCount: number
  controlCount: number
  requiredPPEItems: string[]
}

export interface JSARiskSummary {
  totalHazards: number
  totalControls: number
  totalRequiredPPE: string[]
  highRiskHazardCount: number
  stepSummaries: JSAStepRiskSummary[]
}
