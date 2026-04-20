'use server'

/**
 * JSA domain Server Actions.
 *
 * Single mutation entry point for all JSA domain writes.
 * Replaces every axios mutation in jsaService.ts:
 *   createJSA, updateJSA, deleteJSA, approveJSA, expireJSA, linkHazardToRisk
 *
 * READ functions (getJSAPaged, getJSAById, getHazardsList) remain in jsaService.ts.
 */

import { revalidateTag } from 'next/cache'
import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import type { JSACreateData, JSAUpdateData, JSAResponse, JSAApprovePayload } from '@/services/jsaService'

export interface ActionResult<T = void> {
  success: boolean
  data?: T
  error?: string
}

// ─── Create ───────────────────────────────────────────────────────────────────

/**
 * Create a new JSA record.
 * Replaces: jsaService.createJSA()
 * Called from: JSAForm
 */
export async function createJSAAction(payload: JSACreateData): Promise<ActionResult<JSAResponse>> {
  try {
    const data = await serverFetch<JSAResponse>('/Risk/jsas', {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    revalidateTag(CACHE_TAGS.jsas, 'no-store')
    revalidateTag(CACHE_TAGS.statistics, 'no-store')

    return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create JSA'
    console.error('[createJSAAction]', message)
    return { success: false, error: message }
  }
}

// ─── Update ───────────────────────────────────────────────────────────────────

/**
 * Update an existing JSA record.
 * Replaces: jsaService.updateJSA()
 * Called from: JSAForm
 *
 * The PUT endpoint requires the full JSA object including read-only fields.
 */
export async function updateJSAAction(id: string, payload: JSAUpdateData): Promise<ActionResult<JSAResponse>> {
  try {
    const data = await serverFetch<JSAResponse>(`/Risk/jsas/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    })

    revalidateTag(CACHE_TAGS.jsaById(id), 'no-store')
    revalidateTag(CACHE_TAGS.jsas, 'no-store')

    return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update JSA'
    console.error('[updateJSAAction]', message)
    return { success: false, error: message }
  }
}

// ─── Delete ───────────────────────────────────────────────────────────────────

/**
 * Delete a JSA by ID.
 * Replaces: jsaService.deleteJSA()
 * Called from: JSAListTable
 */
export async function deleteJSAAction(id: string): Promise<ActionResult> {
  try {
    await serverFetch(`/Risk/jsas/${id}`, { method: 'DELETE' })

    revalidateTag(CACHE_TAGS.jsaById(id), 'no-store')
    revalidateTag(CACHE_TAGS.jsas, 'no-store')
    revalidateTag(CACHE_TAGS.statistics, 'no-store')

    return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete JSA'
    console.error('[deleteJSAAction]', message)
    return { success: false, error: message }
  }
}

// ─── Approve ──────────────────────────────────────────────────────────────────

/**
 * Approve a JSA (requires signature).
 * Replaces: jsaService.approveJSA()
 * Called from: JSAApproveDialog
 */
export async function approveJSAAction(id: string, payload: JSAApprovePayload): Promise<ActionResult<JSAResponse>> {
  try {
    const data = await serverFetch<JSAResponse>(`/Risk/jsas/${id}/approve`, {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    revalidateTag(CACHE_TAGS.jsaById(id), 'no-store')
    revalidateTag(CACHE_TAGS.jsas, 'no-store')

    return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to approve JSA'
    console.error('[approveJSAAction]', message)
    return { success: false, error: message }
  }
}

// ─── Expire ───────────────────────────────────────────────────────────────────

/**
 * Expire/delete a JSA from the detail view.
 * Replaces: jsaService.expireJSA()
 * Called from: JSADetailView
 *
 * Note: expireJSA uses DELETE on the same endpoint as deleteJSA.
 * Kept as a separate action for call-site clarity.
 */
export async function expireJSAAction(id: string): Promise<ActionResult> {
  try {
    await serverFetch(`/Risk/jsas/${id}`, { method: 'DELETE' })

    revalidateTag(CACHE_TAGS.jsaById(id), 'no-store')
    revalidateTag(CACHE_TAGS.jsas, 'no-store')
    revalidateTag(CACHE_TAGS.statistics, 'no-store')

    return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to expire JSA'
    console.error('[expireJSAAction]', message)
    return { success: false, error: message }
  }
}

// ─── Link hazard to risk ──────────────────────────────────────────────────────

/**
 * Link a hazard to a risk register record.
 * Replaces: jsaService.linkHazardToRisk()
 * Called from: JSAForm (manual risk linker)
 */
export async function linkHazardToRiskAction(hazardId: string, riskId: string): Promise<ActionResult> {
  try {
    await serverFetch(`/Risk/hazards/${hazardId}/link/${riskId}`, { method: 'POST' })

    revalidateTag(CACHE_TAGS.riskById(riskId), 'no-store')

    return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to link hazard to risk'
    console.error('[linkHazardToRiskAction]', message)
    return { success: false, error: message }
  }
}
