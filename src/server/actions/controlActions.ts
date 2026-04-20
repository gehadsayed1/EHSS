'use server'

/**
 * Controls domain Server Actions.
 *
 * Single mutation entry point for all Controls domain writes.
 * Replaces every axios mutation in:
 *   - controlService.ts  (createControl, updateControl, deleteControl, linkControlToRisk)
 *   - riskControlsService.ts  (createRiskControl, updateRiskControl, deleteRiskControl, verifyControl)
 *
 * READ functions (getControls, getRiskControls) remain in their service files — untouched.
 *
 * Next.js 16: revalidateTag requires a second profile argument.
 * We pass 'no-store' to force immediate invalidation.
 */

import { revalidateTag } from 'next/cache'
import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import type { ControlItem, ControlCreatePayload, ControlUpdatePayload } from '@/services/controlService'
import type { RiskControlData, UpdateRiskControlData, VerifyControlResponse } from '@/services/riskControlsService'

// ─── Shared result shape ──────────────────────────────────────────────────────

export interface ActionResult<T = void> {
  success: boolean
  data?: T
  error?: string
}

// ─── Create (standalone controls page) ───────────────────────────────────────

/**
 * Create a new control record.
 * Replaces: controlService.createControl()
 * Called from: ControlModal
 */
export async function createControlAction(payload: ControlCreatePayload): Promise<ActionResult<ControlItem>> {
  try {
    const data = await serverFetch<ControlItem>('/Risk/controls', {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    revalidateTag(CACHE_TAGS.controls, 'no-store')
    revalidateTag(CACHE_TAGS.statistics, 'no-store')
    // Also invalidate the per-risk controls scope so the detail tab refreshes
    if (payload.riskRegisterId) {
      revalidateTag(CACHE_TAGS.controlsByRisk(payload.riskRegisterId), 'no-store')
    }

    return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create control'
    console.error('[createControlAction]', message)
    return { success: false, error: message }
  }
}

// ─── Create (per-risk detail tab) ─────────────────────────────────────────────

/**
 * Create a control scoped to a specific risk.
 * Replaces: riskControlsService.createRiskControl()
 * Called from: RiskControlsForm
 */
export async function createRiskControlAction(payload: RiskControlData): Promise<ActionResult<ControlItem>> {
  try {
    const data = await serverFetch<ControlItem>('/Risk/controls', {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    revalidateTag(CACHE_TAGS.controls, 'no-store')
    revalidateTag(CACHE_TAGS.statistics, 'no-store')
    // Invalidate the per-risk controls scope so the detail tab refreshes immediately
    revalidateTag(CACHE_TAGS.controlsByRisk(payload.riskRegisterId), 'no-store')

    return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create control'
    console.error('[createRiskControlAction]', message)
    return { success: false, error: message }
  }
}

// ─── Update ───────────────────────────────────────────────────────────────────

/**
 * Update an existing control record.
 * Replaces: controlService.updateControl() and riskControlsService.updateRiskControl()
 * Called from: ControlModal, RiskControlsForm, ControlDetailsDialog
 */
export async function updateControlAction(
  id: string,
  payload: ControlUpdatePayload | UpdateRiskControlData
): Promise<ActionResult<ControlItem>> {
  try {
    const data = await serverFetch<ControlItem>(`/Risk/controls/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    })

    revalidateTag(CACHE_TAGS.controlById(id), 'no-store')
    revalidateTag(CACHE_TAGS.controls, 'no-store')

    return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update control'
    console.error('[updateControlAction]', message)
    return { success: false, error: message }
  }
}

// ─── Delete ───────────────────────────────────────────────────────────────────

/**
 * Delete a control by ID.
 * Replaces: controlService.deleteControl() and riskControlsService.deleteRiskControl()
 * Called from: ControlsListTable, ControlsSection, ControlDetailsDialog
 */
export async function deleteControlAction(id: string): Promise<ActionResult> {
  try {
    await serverFetch(`/Risk/controls/${id}`, { method: 'DELETE' })

    revalidateTag(CACHE_TAGS.controlById(id), 'no-store')
    revalidateTag(CACHE_TAGS.controls, 'no-store')
    revalidateTag(CACHE_TAGS.statistics, 'no-store')

    return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete control'
    console.error('[deleteControlAction]', message)
    return { success: false, error: message }
  }
}

// ─── Verify ───────────────────────────────────────────────────────────────────

/**
 * Update the verification status of a control.
 * Replaces: riskControlsService.verifyControl()
 * Called from: VerifyControlButton
 */
export async function verifyControlAction(
  controlId: string,
  status: number,
  signature: string
): Promise<ActionResult<VerifyControlResponse>> {
  try {
    const data = await serverFetch<VerifyControlResponse>(`/Risk/controls/${controlId}/verify`, {
      method: 'POST',
      body: JSON.stringify({ controlId, status, signature })
    })

    revalidateTag(CACHE_TAGS.controlById(controlId), 'no-store')
    revalidateTag(CACHE_TAGS.controls, 'no-store')

    return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to verify control'
    console.error('[verifyControlAction]', message)
    return { success: false, error: message }
  }
}

// ─── Link to risk ─────────────────────────────────────────────────────────────

/**
 * Link an unlinked control to a risk register record.
 * Replaces: controlService.linkControlToRisk()
 * Called from: LinkControlToRiskDialog
 */
export async function linkControlAction(ctrl: ControlItem, riskId: string): Promise<ActionResult<ControlItem>> {
  try {
    const payload: ControlUpdatePayload = {
      id: ctrl.id,
      riskRegisterId: riskId,
      description: ctrl.description,
      descriptionAr: ctrl.descriptionAr || undefined,
      responsibleUserId: ctrl.responsibleUserId || undefined,
      responsibleDepartmentId: ctrl.responsibleDepartmentId || undefined,
      dueDate: ctrl.dueDate ?? null,
      verificationMethod: ctrl.verificationMethod || undefined,
      verificationMethodAr: ctrl.verificationMethodAr || undefined
    }

    const data = await serverFetch<ControlItem>(`/Risk/controls/${ctrl.id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    })

    revalidateTag(CACHE_TAGS.controlById(ctrl.id), 'no-store')
    revalidateTag(CACHE_TAGS.controls, 'no-store')
    revalidateTag(CACHE_TAGS.riskById(riskId), 'no-store')

    return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to link control to risk'
    console.error('[linkControlAction]', message)
    return { success: false, error: message }
  }
}
