'use server'

/**
 * Risk register Server Actions.
 *
 * Single mutation entry point for all Risk domain writes.
 * Client Components call these instead of riskService.addRisk / updateRisk.
 * After every mutation, revalidateTag() busts the server-side cache so the
 * next SSR render of the listing page shows fresh data.
 *
 * READ functions (getRisks, getRiskById) remain in riskService.ts — untouched.
 *
 * Next.js 16: revalidateTag requires a second profile argument.
 * We pass 'no-store' to force immediate invalidation with no stale window.
 */

import { revalidateTag } from 'next/cache'
import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import type { RiskDataType } from '@/services/riskService'

// ─── Shared result shape ──────────────────────────────────────────────────────

export interface ActionResult<T = void> {
  success: boolean
  data?: T
  error?: string
}

// ─── Delete ───────────────────────────────────────────────────────────────────

export async function deleteRiskAction(id: string): Promise<ActionResult> {
  try {
    await serverFetch(`/Risk/${id}`, { method: 'DELETE' })

    revalidateTag(CACHE_TAGS.risks, 'no-store')
    revalidateTag(CACHE_TAGS.statistics, 'no-store')

    return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete risk'
    console.error('[deleteRiskAction]', message)
    return { success: false, error: message }
  }
}

// ─── Create ───────────────────────────────────────────────────────────────────

/**
 * Create a new risk record.
 *
 * Replaces: riskService.addRisk()
 * Called from: AddRiskModal, AddRiskDrawer
 *
 * The backend POST /Risk does not accept a status field on creation.
 * If the caller needs to set a non-Open status after creation, use
 * updateRiskAction() with the returned id.
 */
export async function createRiskAction(payload: Partial<RiskDataType>): Promise<ActionResult<RiskDataType>> {
  try {
    const data = await serverFetch<RiskDataType>('/Risk', {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    revalidateTag(CACHE_TAGS.risks, 'no-store')
    revalidateTag(CACHE_TAGS.statistics, 'no-store')

    return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create risk'
    console.error('[createRiskAction]', message)
    return { success: false, error: message }
  }
}

// ─── Update (full) ────────────────────────────────────────────────────────────

/**
 * Update an existing risk record (full payload).
 *
 * Replaces: riskService.updateRisk()
 * Called from: AddRiskModal, AddRiskDrawer
 */
export async function updateRiskAction(
  id: string,
  payload: Partial<RiskDataType>
): Promise<ActionResult<RiskDataType>> {
  try {
    const data = await serverFetch<RiskDataType>(`/Risk/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    })

    revalidateTag(CACHE_TAGS.riskById(id), 'no-store')
    revalidateTag(CACHE_TAGS.risks, 'no-store')

    return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update risk'
    console.error('[updateRiskAction]', message)
    return { success: false, error: message }
  }
}

// ─── Update status (inline table) ────────────────────────────────────────────

/**
 * Update only the status of a risk (inline select in the table).
 *
 * Replaces: riskService.updateRisk() called from RiskListTable.handleStatusChange
 * Sends the full risk payload with the new status — same contract as updateRiskAction
 * but named separately so the intent is clear at the call site.
 */
export async function updateRiskStatusAction(
  id: string,
  payload: Partial<RiskDataType>
): Promise<ActionResult<RiskDataType>> {
  try {
    const data = await serverFetch<RiskDataType>(`/Risk/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    })

    revalidateTag(CACHE_TAGS.riskById(id), 'no-store')
    revalidateTag(CACHE_TAGS.risks, 'no-store')

    return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update risk status'
    console.error('[updateRiskStatusAction]', message)
    return { success: false, error: message }
  }
}
