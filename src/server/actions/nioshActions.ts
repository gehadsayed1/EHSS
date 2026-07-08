'use server'

/**
 * NIOSH Lifting Analysis Server Actions.
 *
 * Single mutation entry point for all NIOSH domain writes.
 * Client Components call these instead of direct axios mutations.
 * After every mutation, updateTag() busts the server-side cache so the
 * next SSR render of the listing page shows fresh data.
 *
 * READ functions (getNioshAnalyses, getNioshById) remain in nioshService.ts — untouched.
 */

import { updateTag } from 'next/cache'

import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { requirePermission } from '@/features/permissions/utils/requirePermission'
import type { NioshCalculatePayload, NioshCalculateResult } from '@/services/nioshService'

// ─── Shared result shape ──────────────────────────────────────────────────────

export interface ActionResult<T = void> {
  success: boolean
  data?: T
  error?: string
}

// ─── Calculate (preview only — does NOT save) ─────────────────────────────────

/**
 * Calculate NIOSH lifting index without saving.
 * Returns LI, RWL, and risk level for preview in the form modal.
 *
 * Endpoint: POST /api/Niosh/calculate
 */
export async function calculateNioshAction(
  payload: NioshCalculatePayload
): Promise<ActionResult<NioshCalculateResult>> {
  try {
    await requirePermission('Niosh.Create')

    const data = await serverFetch<NioshCalculateResult>('/Niosh/calculate', {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    console.log('[calculateNioshAction] response →', JSON.stringify(data))
    
return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to calculate NIOSH lifting index'

    console.error('[calculateNioshAction]', message)
    
return { success: false, error: message }
  }
}

// ─── Calculate and Save ───────────────────────────────────────────────────────

/**
 * Calculate NIOSH lifting index AND persist the analysis record.
 * Returns the same NioshCalculateResult shape as calculate — the
 * savedAnalysisId field will be populated when saved successfully.
 *
 * Endpoint: POST /api/Niosh/calculate-and-save
 */
export async function calculateAndSaveNioshAction(
  payload: NioshCalculatePayload
): Promise<ActionResult<NioshCalculateResult>> {
  try {
    await requirePermission('Niosh.Create')

    console.log('[calculateAndSaveNioshAction] payload →', JSON.stringify(payload))

    const data = await serverFetch<NioshCalculateResult>('/Niosh/calculate-and-save', {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    console.log('[calculateAndSaveNioshAction] response →', JSON.stringify(data))

    updateTag(CACHE_TAGS.niosh)

    return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to save NIOSH analysis'

    console.error('[calculateAndSaveNioshAction]', message)
    
return { success: false, error: message }
  }
}

// ─── Delete ───────────────────────────────────────────────────────────────────

/**
 * Delete a NIOSH analysis record by ID.
 * Invalidates the NIOSH list cache.
 *
 * Endpoint: DELETE /api/Niosh/analysis/{id}
 */
export async function deleteNioshAction(id: string): Promise<ActionResult> {
  try {
    await requirePermission('Niosh.Delete')

    await serverFetch(`/Niosh/analysis/${id}`, { method: 'DELETE' })

    updateTag(CACHE_TAGS.niosh)
    updateTag(CACHE_TAGS.nioshById(id))

    return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete NIOSH analysis'

    console.error('[deleteNioshAction]', message)
    
return { success: false, error: message }
  }
}
