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

import { revalidateTag } from 'next/cache'
import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import type { RiskReviewCreateData, RiskReviewResponse } from '@/services/riskReviewService'
import type { RiskDataType } from '@/services/riskService'

export interface ActionResult<T = void> {
  success: boolean
  data?: T
  error?: string
}

// ─── Create review ────────────────────────────────────────────────────────────

/**
 * Create a new review for a risk.
 * Replaces: riskReviewService.createReview()
 * Called from: ReviewForm
 */
export async function createReviewAction(payload: RiskReviewCreateData): Promise<ActionResult<RiskReviewResponse>> {
  try {
    const data = await serverFetch<RiskReviewResponse>('/Risk/reviews', {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    revalidateTag(CACHE_TAGS.reviews, 'no-store')
    revalidateTag(CACHE_TAGS.reviewsByRisk(payload.riskRegisterId), 'no-store')

    return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create review'
    console.error('[createReviewAction]', message)
    return { success: false, error: message }
  }
}

// ─── Delete review ────────────────────────────────────────────────────────────

/**
 * Delete a review by ID.
 * Replaces: riskReviewService.deleteReview()
 * Called from: ReviewsSection, RiskReviewMonitoringView
 */
export async function deleteReviewAction(id: string, riskId?: string): Promise<ActionResult> {
  try {
    await serverFetch(`/Risk/reviews/${id}`, { method: 'DELETE' })

    revalidateTag(CACHE_TAGS.reviews, 'no-store')
    if (riskId) {
      revalidateTag(CACHE_TAGS.reviewsByRisk(riskId), 'no-store')
    }

    return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete review'
    console.error('[deleteReviewAction]', message)
    return { success: false, error: message }
  }
}

// ─── Close risk ───────────────────────────────────────────────────────────────

/**
 * Close a risk record (requires signature).
 * Replaces: riskReviewService.closeRisk()
 * Called from: CloseReviewDialog
 */
export async function closeRiskAction(riskId: string, signature: string): Promise<ActionResult> {
  try {
    await serverFetch(`/Risk/${riskId}/close`, {
      method: 'POST',
      body: JSON.stringify({ riskId, signature })
    })

    revalidateTag(CACHE_TAGS.riskById(riskId), 'no-store')
    revalidateTag(CACHE_TAGS.risks, 'no-store')
    revalidateTag(CACHE_TAGS.reviews, 'no-store')
    revalidateTag(CACHE_TAGS.statistics, 'no-store')

    return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to close risk'
    console.error('[closeRiskAction]', message)
    return { success: false, error: message }
  }
}

// ─── Reopen risk ──────────────────────────────────────────────────────────────

/**
 * Reopen a closed risk by resetting its status to Open.
 * Replaces: riskReviewService.reopenRisk()
 * Called from: ReviewsSection
 *
 * The backend requires the full risk payload with status=0.
 * The risk object is passed from the client (already in context).
 */
export async function reopenRiskAction(risk: RiskDataType): Promise<ActionResult<RiskDataType>> {
  try {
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

    revalidateTag(CACHE_TAGS.riskById(risk.id), 'no-store')
    revalidateTag(CACHE_TAGS.risks, 'no-store')
    revalidateTag(CACHE_TAGS.statistics, 'no-store')

    return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to reopen risk'
    console.error('[reopenRiskAction]', message)
    return { success: false, error: message }
  }
}
