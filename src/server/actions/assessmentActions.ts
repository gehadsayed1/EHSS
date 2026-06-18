'use server'

/**
 * Assessments domain Server Actions.
 *
 * Single mutation entry point for all Assessment domain writes.
 * Replaces every axios mutation in riskAssessmentService.ts:
 *   createRiskAssessment, updateRiskAssessment, deleteRiskAssessment
 *
 * READ functions (getRiskAssessments) remain in riskAssessmentService.ts.
 */

import { updateTag } from 'next/cache'

import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { requirePermission } from '@/features/permissions/utils/requirePermission'
import type { RiskAssessmentData, RiskAssessmentResponse } from '@/services/riskAssessmentService'

export interface ActionResult<T = void> {
  success: boolean
  data?: T
  error?: string
}

// ─── Create ───────────────────────────────────────────────────────────────────

export async function createAssessmentAction(
  payload: RiskAssessmentData
): Promise<ActionResult<RiskAssessmentResponse>> {
  try {
    await requirePermission('Risks.Assess')

    const data = await serverFetch<RiskAssessmentResponse>('/Risk/assessments', {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.assessments)
    updateTag(CACHE_TAGS.assessmentsByRisk(payload.riskRegisterId))
    updateTag(CACHE_TAGS.riskById(payload.riskRegisterId))

    return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create assessment'

    console.error('[createAssessmentAction]', message)
    
return { success: false, error: message }
  }
}

// ─── Update ───────────────────────────────────────────────────────────────────

export async function updateAssessmentAction(
  id: string,
  payload: RiskAssessmentData
): Promise<ActionResult<RiskAssessmentResponse>> {
  try {
    await requirePermission('Risks.Assess')

    const data = await serverFetch<RiskAssessmentResponse>(`/Risk/assessments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.assessments)
    updateTag(CACHE_TAGS.assessmentsByRisk(payload.riskRegisterId))

    return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update assessment'

    console.error('[updateAssessmentAction]', message)
    
return { success: false, error: message }
  }
}

// ─── Delete ───────────────────────────────────────────────────────────────────

export async function deleteAssessmentAction(id: string, riskId: string): Promise<ActionResult> {
  try {
    await requirePermission('Risks.Assess')
    await serverFetch(`/Risk/assessments/${id}`, { method: 'DELETE' })

    updateTag(CACHE_TAGS.assessments)
    updateTag(CACHE_TAGS.assessmentsByRisk(riskId))
    updateTag(CACHE_TAGS.riskById(riskId))

    return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete assessment'

    console.error('[deleteAssessmentAction]', message)
    
return { success: false, error: message }
  }
}
