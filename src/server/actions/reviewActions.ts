'use server'

/**
 * Reviews domain Server Actions.
 *
 * Single mutation entry point for all Review domain writes.
 * Replaces every axios mutation in riskReviewService.ts:
 *   createReview, deleteReview, closeRisk, reopenRisk
 *
 * READ functions (getReviews, getAllReviewsPaged) remain in riskReviewService.ts.
 */

import { updateTag } from 'next/cache'

import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { requirePermission } from '@/features/permissions/utils/requirePermission'
import type { RiskReviewCreateData, RiskReviewResponse } from '@/services/riskReviewService'
import type { RiskDataType } from '@/services/riskService'

export interface ActionResult<T = void> {
  success: boolean
  data?: T
  error?: string
}

// ─── Create review ────────────────────────────────────────────────────────────

export async function createReviewAction(payload: RiskReviewCreateData): Promise<ActionResult<RiskReviewResponse>> {
  try {
    await requirePermission('RiskReviews.Create')

    const data = await serverFetch<RiskReviewResponse>('/Risk/reviews', {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.reviews)
    updateTag(CACHE_TAGS.reviewsByRisk(payload.riskRegisterId))

    return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create review'

    console.error('[createReviewAction]', message)
    
return { success: false, error: message }
  }
}

// ─── Delete review ────────────────────────────────────────────────────────────

export async function deleteReviewAction(id: string, riskId?: string): Promise<ActionResult> {
  try {
    await requirePermission('RiskReviews.Delete')
    await serverFetch(`/Risk/reviews/${id}`, { method: 'DELETE' })

    updateTag(CACHE_TAGS.reviews)

    if (riskId) {
      updateTag(CACHE_TAGS.reviewsByRisk(riskId))
    }

    return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete review'

    console.error('[deleteReviewAction]', message)
    
return { success: false, error: message }
  }
}

// ─── Close risk ───────────────────────────────────────────────────────────────

export async function closeRiskAction(riskId: string, signature: string): Promise<ActionResult> {
  try {
    await requirePermission('Risks.Close')
    await serverFetch(`/Risk/${riskId}/close`, {
      method: 'POST',
      body: JSON.stringify({ riskId, signature })
    })

    updateTag(CACHE_TAGS.riskById(riskId))
    updateTag(CACHE_TAGS.risks)
    updateTag(CACHE_TAGS.reviews)
    updateTag(CACHE_TAGS.statistics)

    return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to close risk'

    console.error('[closeRiskAction]', message)
    
return { success: false, error: message }
  }
}

// ─── Reopen risk ──────────────────────────────────────────────────────────────

export async function reopenRiskAction(risk: RiskDataType): Promise<ActionResult<RiskDataType>> {
  try {
    await requirePermission('Risks.Edit')

    const payload = {
      ...risk,
      status: 0,
      closedAt: null,
      safetyManagerSignature: null,
      assessments: undefined,
      controlMeasures: undefined,
      reviews: undefined
    }

    const data = await serverFetch<RiskDataType>(`/Risk/${risk.id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.riskById(risk.id))
    updateTag(CACHE_TAGS.risks)
    updateTag(CACHE_TAGS.statistics)

    return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to reopen risk'

    console.error('[reopenRiskAction]', message)
    
return { success: false, error: message }
  }
}
