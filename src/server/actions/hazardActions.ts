'use server'

/**
 * Hazards domain Server Actions.
 *
 * Single mutation entry point for all Hazard domain writes.
 * Replaces every axios mutation in hazardService.ts:
 *   createHazard, updateHazard, deleteHazard, linkHazardToRisk
 *
 * READ functions (getHazardsPaged, getHazardById) remain in hazardService.ts.
 */

import { revalidateTag } from 'next/cache'
import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import type { HazardCreatePayload, HazardUpdatePayload, HazardListItem } from '@/services/hazardService'

export interface ActionResult<T = void> {
  success: boolean
  data?: T
  error?: string
}

// ─── Create ───────────────────────────────────────────────────────────────────

/**
 * Create a new hazard record.
 * Replaces: hazardService.createHazard()
 * Called from: HazardModal
 */
export async function createHazardAction(payload: HazardCreatePayload): Promise<ActionResult<HazardListItem>> {
  try {
    const data = await serverFetch<HazardListItem>('/Risk/hazards', {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    revalidateTag(CACHE_TAGS.hazards, 'no-store')
    revalidateTag(CACHE_TAGS.statistics, 'no-store')

    return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create hazard'
    console.error('[createHazardAction]', message)
    return { success: false, error: message }
  }
}

// ─── Update ───────────────────────────────────────────────────────────────────

/**
 * Update an existing hazard record.
 * Replaces: hazardService.updateHazard()
 * Called from: HazardModal
 */
export async function updateHazardAction(
  id: string,
  payload: HazardUpdatePayload
): Promise<ActionResult<HazardListItem>> {
  try {
    const data = await serverFetch<HazardListItem>(`/Risk/hazards/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    })

    revalidateTag(CACHE_TAGS.hazardById(id), 'no-store')
    revalidateTag(CACHE_TAGS.hazards, 'no-store')

    return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update hazard'
    console.error('[updateHazardAction]', message)
    return { success: false, error: message }
  }
}

// ─── Delete ───────────────────────────────────────────────────────────────────

/**
 * Delete a hazard by ID.
 * Replaces: hazardService.deleteHazard()
 * Called from: HazardListTable, HazardDetailView
 */
export async function deleteHazardAction(id: string): Promise<ActionResult> {
  try {
    await serverFetch(`/Risk/hazards/${id}`, { method: 'DELETE' })

    revalidateTag(CACHE_TAGS.hazardById(id), 'no-store')
    revalidateTag(CACHE_TAGS.hazards, 'no-store')
    revalidateTag(CACHE_TAGS.statistics, 'no-store')

    return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete hazard'
    console.error('[deleteHazardAction]', message)
    return { success: false, error: message }
  }
}

// ─── Link to risk ─────────────────────────────────────────────────────────────

/**
 * Link a hazard to a risk register record.
 * Replaces: hazardService.linkHazardToRisk()
 * Called from: HazardListTable (LinkedRiskCell)
 */
export async function linkHazardToRiskAction(hazardId: string, riskId: string): Promise<ActionResult> {
  try {
    await serverFetch(`/Risk/hazards/${hazardId}/link/${riskId}`, { method: 'POST' })

    revalidateTag(CACHE_TAGS.hazardById(hazardId), 'no-store')
    revalidateTag(CACHE_TAGS.hazards, 'no-store')
    revalidateTag(CACHE_TAGS.riskById(riskId), 'no-store')

    return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to link hazard to risk'
    console.error('[linkHazardToRiskAction]', message)
    return { success: false, error: message }
  }
}
