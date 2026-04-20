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

import { revalidateTag } from 'next/cache'
import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import type { RiskAssessmentData, RiskAssessmentResponse } from '@/services/riskAssessmentService'

export interface ActionResult<T = void> {
  success: boolean
  data?: T
  error?: string
}

// ─── Create ───────────────────────────────────────────────────────────────────

/**
 * Create a new risk assessment.
 * Replaces: riskAssessmentService.createRiskAssessment()
 * Called from: AssessmentForm
 */
export async function createAssessmentAction(
  payload: RiskAssessmentData
): Promise<ActionResult<RiskAssessmentResponse>> {
  try {
    const data = await serverFetch<RiskAssessmentResponse>('/Risk/assessments', {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    revalidateTag(CACHE_TAGS.assessments, 'no-store')
    revalidateTag(CACHE_TAGS.assessmentsByRisk(payload.riskRegisterId), 'no-store')
    revalidateTag(CACHE_TAGS.riskById(payload.riskRegisterId), 'no-store')

    return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create assessment'
    console.error('[createAssessmentAction]', message)
    return { success: false, error: message }
  }
}

// ─── Update ───────────────────────────────────────────────────────────────────

/**
 * Update an existing risk assessment.
 * Replaces: riskAssessmentService.updateRiskAssessment()
 * Called from: AssessmentForm
 */
export async function updateAssessmentAction(
  id: string,
  payload: RiskAssessmentData
): Promise<ActionResult<RiskAssessmentResponse>> {
  try {
    const data = await serverFetch<RiskAssessmentResponse>(`/Risk/assessments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    })

    revalidateTag(CACHE_TAGS.assessments, 'no-store')
    revalidateTag(CACHE_TAGS.assessmentsByRisk(payload.riskRegisterId), 'no-store')

    return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update assessment'
    console.error('[updateAssessmentAction]', message)
    return { success: false, error: message }
  }
}

// ─── Delete ───────────────────────────────────────────────────────────────────

/**
 * Delete a risk assessment by ID.
 * Replaces: riskAssessmentService.deleteRiskAssessment()
 * Called from: AssessmentsSection, AssessmentDetailsDialog
 */
export async function deleteAssessmentAction(id: string, riskId: string): Promise<ActionResult> {
  try {
    await serverFetch(`/Risk/assessments/${id}`, { method: 'DELETE' })

    revalidateTag(CACHE_TAGS.assessments, 'no-store')
    revalidateTag(CACHE_TAGS.assessmentsByRisk(riskId), 'no-store')
    revalidateTag(CACHE_TAGS.riskById(riskId), 'no-store')

    return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete assessment'
    console.error('[deleteAssessmentAction]', message)
    return { success: false, error: message }
  }
}
