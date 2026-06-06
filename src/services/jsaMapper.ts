/**
 * JSAS Mapper
 *
 * Translates between API wire types (jsaService.ts) and the internal domain
 * model (types/jsa/index.ts).
 *
 * Rules:
 *  - Does NOT change the API contract.
 *  - Hazards and controls stay nested inside steps — never flattened.
 *  - Computed risk summaries are runtime-only, never persisted.
 */

import type {
  JSAResponse,
  JSAStepResponse,
  JSAHazardWire,
  JSAControlWire,
  JSACreateData,
  JSAUpdateData
} from '@/services/jsaService'
import type {
  JSAAggregate,
  JSAStep,
  JSAHazardReference,
  JSAControlReference,
  JSARiskSummary,
  JSAStepRiskSummary
} from '@/types/jsa/index'
import { JSATaskStatus } from '@/types/jsa/index'

// ---------------------------------------------------------------------------
// Wire → Domain
// ---------------------------------------------------------------------------

function mapControlWire(wire: JSAControlWire): JSAControlReference {
  return {
    id: wire.id,
    controlType: wire.controlType,
    controlTypeName: wire.controlTypeName,
    description: wire.description,
    descriptionAr: wire.descriptionAr,
    requiredPPE: wire.requiredPPE ?? []
  }
}

function mapHazardWire(wire: JSAHazardWire): JSAHazardReference {
  return {
    id: wire.id,
    hazardType: wire.hazardType,
    hazardTypeAr: wire.hazardTypeAr,
    description: wire.description,
    descriptionAr: wire.descriptionAr,
    controls: (wire.controls ?? []).map(mapControlWire),
    inherentLikelihood: wire.inherentLikelihood,
    inherentSeverity: wire.inherentSeverity,
    inherentRiskRating: wire.inherentRiskRating,
    inherentRiskLevel: wire.inherentRiskLevel,
    residualLikelihood: wire.residualLikelihood,
    residualSeverity: wire.residualSeverity,
    residualRiskRating: wire.residualRiskRating,
    residualRiskLevel: wire.residualRiskLevel
  }
}

function mapStepResponseToDomain(wire: JSAStepResponse): JSAStep {
  return {
    id: wire.id,
    stepNumber: wire.stepNumber,
    description: wire.description,
    descriptionAr: wire.descriptionAr,
    hazards: (wire.hazards ?? []).map(mapHazardWire)
  }
}

export function mapJSAResponseToDomain(wire: JSAResponse): JSAAggregate {
  return {
    id: wire.id,
    jsaNumber: wire.jsaNumber,
    taskName: wire.taskName,
    taskNameAr: wire.taskNameAr,
    locationId: wire.locationId,
    locationName: wire.locationName,
    departmentId: wire.departmentId,
    departmentName: wire.departmentName,
    status: wire.status as JSATaskStatus,
    statusName: wire.statusName,
    statusColor: wire.statusColor,
    approvedById: wire.approvedById,
    approvedByName: wire.approvedByName,
    approvedAt: wire.approvedAt,
    expiryDate: wire.expiryDate,
    steps: (wire.steps ?? []).map(mapStepResponseToDomain),
    createdById: wire.createdById,
    createdByName: wire.createdByName,
    createdAt: wire.createdAt,
    updatedAt: wire.updatedAt
  }
}

// ---------------------------------------------------------------------------
// Domain → Wire (create / update payloads)
// ---------------------------------------------------------------------------

/**
 * Maps a JSAAggregate (or partial form state) to a JSACreateData wire payload.
 * Hazards and controls are fully embedded — no master-data IDs.
 */
export function mapDomainToCreatePayload(
  domain: Pick<JSAAggregate, 'taskName' | 'taskNameAr' | 'locationId' | 'departmentId' | 'expiryDate' | 'steps'>
): JSACreateData {
  return {
    taskName: domain.taskName,
    taskNameAr: domain.taskNameAr || undefined,
    locationId: domain.locationId ?? null,
    departmentId: domain.departmentId ?? null,
    expiryDate: domain.expiryDate ?? null,
    steps: domain.steps.map((step, i) => ({
      id: step.id,
      stepNumber: i + 1,
      description: step.description,
      descriptionAr: step.descriptionAr || undefined,
      hazards: step.hazards.map(hazard => ({
        id: hazard.id || undefined,
        hazardType: hazard.hazardType || undefined,
        hazardTypeAr: hazard.hazardTypeAr || undefined,
        description: hazard.description,
        descriptionAr: hazard.descriptionAr || undefined,
        controls: hazard.controls.map(ctrl => ({
          id: ctrl.id || undefined,
          controlType: ctrl.controlType,
          description: ctrl.description,
          descriptionAr: ctrl.descriptionAr || undefined,
          requiredPPE: ctrl.requiredPPE.length > 0 ? ctrl.requiredPPE : undefined
        }))
      }))
    }))
  }
}

export function mapDomainToUpdatePayload(domain: JSAAggregate): JSAUpdateData {
  return { id: domain.id, ...mapDomainToCreatePayload(domain) }
}

// ---------------------------------------------------------------------------
// Runtime-computed helpers — NOT persisted, NOT sent to API
// ---------------------------------------------------------------------------

export function computeJSARiskSummary(aggregate: JSAAggregate): JSARiskSummary {
  const stepSummaries: JSAStepRiskSummary[] = aggregate.steps.map(step => {
    const controlCount = step.hazards.reduce((sum, h) => sum + h.controls.length, 0)
    const ppe = step.hazards.flatMap(h => h.controls.flatMap(c => c.requiredPPE))
    return {
      stepNumber: step.stepNumber,
      hazardCount: step.hazards.length,
      controlCount,
      requiredPPEItems: [...new Set(ppe)]
    }
  })

  const totalHazards = stepSummaries.reduce((s, x) => s + x.hazardCount, 0)
  const totalControls = stepSummaries.reduce((s, x) => s + x.controlCount, 0)
  const allPPE = [...new Set(stepSummaries.flatMap(s => s.requiredPPEItems))]

  const highRiskHazardCount = aggregate.steps.reduce(
    (count, step) =>
      count + step.hazards.filter(h => h.inherentRiskLevel === 'High' || h.inherentRiskLevel === 'Critical').length,
    0
  )

  return { totalHazards, totalControls, totalRequiredPPE: allPPE, highRiskHazardCount, stepSummaries }
}
