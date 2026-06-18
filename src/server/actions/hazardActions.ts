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

import { updateTag } from 'next/cache'

import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { requirePermission } from '@/features/permissions/utils/requirePermission'
import type { HazardCreatePayload, HazardUpdatePayload, HazardListItem } from '@/services/hazardService'

export interface ActionResult<T = void> {
  success: boolean
  data?: T
  error?: string
}

// ─── Create ───────────────────────────────────────────────────────────────────

export async function createHazardAction(payload: HazardCreatePayload): Promise<ActionResult<HazardListItem>> {
  try {
    await requirePermission('Hazards.Create')

    const data = await serverFetch<HazardListItem>('/Risk/hazards', {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.hazards)
    updateTag(CACHE_TAGS.statistics)

    return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create hazard'

    console.error('[createHazardAction]', message)
    
return { success: false, error: message }
  }
}

// ─── Update ───────────────────────────────────────────────────────────────────

export async function updateHazardAction(
  id: string,
  payload: HazardUpdatePayload
): Promise<ActionResult<HazardListItem>> {
  try {
    await requirePermission('Hazards.Edit')

    const data = await serverFetch<HazardListItem>(`/Risk/hazards/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.hazardById(id))
    updateTag(CACHE_TAGS.hazards)

    return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update hazard'

    console.error('[updateHazardAction]', message)
    
return { success: false, error: message }
  }
}

// ─── Delete ───────────────────────────────────────────────────────────────────

export async function deleteHazardAction(id: string): Promise<ActionResult> {
  try {
    await requirePermission('Hazards.Delete')
    await serverFetch(`/Risk/hazards/${id}`, { method: 'DELETE' })

    updateTag(CACHE_TAGS.hazardById(id))
    updateTag(CACHE_TAGS.hazards)
    updateTag(CACHE_TAGS.statistics)

    return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete hazard'

    console.error('[deleteHazardAction]', message)
    
return { success: false, error: message }
  }
}

// ─── Link to risk ─────────────────────────────────────────────────────────────

export async function linkHazardToRiskAction(hazardId: string, riskId: string): Promise<ActionResult<HazardListItem>> {
  try {
    await requirePermission('Hazards.Link')
    const data = await serverFetch<HazardListItem>(`/Risk/hazards/${hazardId}/link/${riskId}`, { method: 'POST' })

    updateTag(CACHE_TAGS.hazardById(hazardId))
    updateTag(CACHE_TAGS.hazards)
    updateTag(CACHE_TAGS.riskById(riskId))

    return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to link hazard to risk'

    console.error('[linkHazardToRiskAction]', message)
    
return { success: false, error: message }
  }
}
