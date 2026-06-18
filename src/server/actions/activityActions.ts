'use server'

/**
 * Activity Server Actions.
 * All writes go through here — never axios in UI for mutations.
 */

import { updateTag } from 'next/cache'

import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { requirePermission } from '@/features/permissions/utils/requirePermission'
import type { ActivityDataType } from '@/services/lookupService'

export interface ActionResult<T = void> {
  success: boolean
  data?: T
  error?: string
}

export async function createActivityAction(
  payload: Partial<ActivityDataType>
): Promise<ActionResult<ActivityDataType>> {
  try {
    await requirePermission('Users.ManagePermissions')

    const data = await serverFetch<ActivityDataType>('/Lookup/activities', {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.activities)
    updateTag(CACHE_TAGS.lookupStatistics)
    
return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create activity'

    console.error('[createActivityAction]', message)
    
return { success: false, error: message }
  }
}

export async function updateActivityAction(
  id: number,
  payload: Partial<ActivityDataType>
): Promise<ActionResult<ActivityDataType>> {
  try {
    await requirePermission('Users.ManagePermissions')

    const data = await serverFetch<ActivityDataType>(`/Lookup/activities/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.activityById(String(id)))
    updateTag(CACHE_TAGS.activities)
    
return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update activity'

    console.error('[updateActivityAction]', message)
    
return { success: false, error: message }
  }
}

export async function deleteActivityAction(id: number): Promise<ActionResult> {
  try {
    await requirePermission('Users.ManagePermissions')
    await serverFetch(`/Lookup/activities/${id}`, { method: 'DELETE' })
    updateTag(CACHE_TAGS.activities)
    updateTag(CACHE_TAGS.lookupStatistics)
    
return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete activity'

    console.error('[deleteActivityAction]', message)
    
return { success: false, error: message }
  }
}

export async function toggleActivityAction(id: number, isActive: boolean): Promise<ActionResult> {
  try {
    await requirePermission('Users.ManagePermissions')
    await serverFetch(`/Lookup/activities/${id}/toggle?isActive=${isActive}`, { method: 'PATCH' })
    updateTag(CACHE_TAGS.activityById(String(id)))
    updateTag(CACHE_TAGS.activities)
    
return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to toggle activity'

    console.error('[toggleActivityAction]', message)
    
return { success: false, error: message }
  }
}
