'use server'

/**
 * JSA domain Server Actions.
 *
 * Single mutation entry point for all JSA domain writes.
 * Replaces every axios mutation in jsaService.ts:
 *   createJSA, updateJSA, deleteJSA, approveJSA, expireJSA
 *
 * READ functions (getJSAPaged, getJSAById, getHazardsList) remain in jsaService.ts.
 */

import { updateTag } from 'next/cache'

import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { requirePermission } from '@/features/permissions/utils/requirePermission'
import type { JSACreateData, JSAUpdateData, JSAResponse, JSAApprovePayload } from '@/services/jsaService'

export interface ActionResult<T = void> {
  success: boolean
  data?: T
  error?: string
}

// ─── Create ───────────────────────────────────────────────────────────────────

export async function createJSAAction(payload: JSACreateData): Promise<ActionResult<JSAResponse>> {
  try {
    await requirePermission('JSA.Create')

    const data = await serverFetch<JSAResponse>('/Risk/jsas', {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.jsas)
    updateTag(CACHE_TAGS.statistics)

    return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create JSA'

    console.error('[createJSAAction]', message)
    
return { success: false, error: message }
  }
}

// ─── Update ───────────────────────────────────────────────────────────────────

export async function updateJSAAction(id: string, payload: JSAUpdateData): Promise<ActionResult<JSAResponse>> {
  try {
    await requirePermission('JSA.Edit')

    const data = await serverFetch<JSAResponse>(`/Risk/jsas/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.jsaById(id))
    updateTag(CACHE_TAGS.jsas)

    return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update JSA'

    console.error('[updateJSAAction]', message)
    
return { success: false, error: message }
  }
}

// ─── Delete ───────────────────────────────────────────────────────────────────

export async function deleteJSAAction(id: string): Promise<ActionResult> {
  try {
    await requirePermission('JSA.Delete')
    await serverFetch(`/Risk/jsas/${id}`, { method: 'DELETE' })

    updateTag(CACHE_TAGS.jsaById(id))
    updateTag(CACHE_TAGS.jsas)
    updateTag(CACHE_TAGS.statistics)

    return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete JSA'

    console.error('[deleteJSAAction]', message)
    
return { success: false, error: message }
  }
}

// ─── Approve ──────────────────────────────────────────────────────────────────

export async function approveJSAAction(id: string, payload: JSAApprovePayload): Promise<ActionResult<JSAResponse>> {
  try {
    await requirePermission('JSA.Approve')

    const data = await serverFetch<JSAResponse>(`/Risk/jsas/${id}/approve`, {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.jsaById(id))
    updateTag(CACHE_TAGS.jsas)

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
 * Note: uses DELETE on the same endpoint as deleteJSA.
 * Kept as a separate action for call-site clarity.
 */
export async function expireJSAAction(id: string): Promise<ActionResult> {
  try {
    await requirePermission('JSA.Delete')
    await serverFetch(`/Risk/jsas/${id}`, { method: 'DELETE' })

    updateTag(CACHE_TAGS.jsaById(id))
    updateTag(CACHE_TAGS.jsas)
    updateTag(CACHE_TAGS.statistics)

    return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to expire JSA'

    console.error('[expireJSAAction]', message)
    
return { success: false, error: message }
  }
}

// ─── linkHazardToRiskAction removed ──────────────────────────────────────────
// Canonical implementation lives in src/server/actions/hazardActions.ts
// JSAForm imports from hazardActions directly.
