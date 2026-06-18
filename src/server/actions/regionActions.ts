'use server'

/**
 * Region Server Actions.
 */

import { updateTag } from 'next/cache'

import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { requirePermission } from '@/features/permissions/utils/requirePermission'
import type { RegionDataType } from '@/services/lookupService'

export interface ActionResult<T = void> {
  success: boolean
  data?: T
  error?: string
}

export async function createRegionAction(payload: Partial<RegionDataType>): Promise<ActionResult<RegionDataType>> {
  try {
    await requirePermission('Users.ManagePermissions')

    const data = await serverFetch<RegionDataType>('/Lookup/regions', {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.regions)
    updateTag(CACHE_TAGS.lookupStatistics)
    
return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create region'

    console.error('[createRegionAction]', message)
    
return { success: false, error: message }
  }
}

export async function updateRegionAction(
  id: number,
  payload: Partial<RegionDataType>
): Promise<ActionResult<RegionDataType>> {
  try {
    await requirePermission('Users.ManagePermissions')

    const data = await serverFetch<RegionDataType>(`/Lookup/regions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.regionById(String(id)))
    updateTag(CACHE_TAGS.regions)
    
return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update region'

    console.error('[updateRegionAction]', message)
    
return { success: false, error: message }
  }
}

export async function deleteRegionAction(id: number): Promise<ActionResult> {
  try {
    await requirePermission('Users.ManagePermissions')
    await serverFetch(`/Lookup/regions/${id}`, { method: 'DELETE' })
    updateTag(CACHE_TAGS.regions)
    updateTag(CACHE_TAGS.lookupStatistics)
    
return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete region'

    console.error('[deleteRegionAction]', message)
    
return { success: false, error: message }
  }
}

export async function toggleRegionAction(id: number, isActive: boolean): Promise<ActionResult> {
  try {
    await requirePermission('Users.ManagePermissions')
    await serverFetch(`/Lookup/regions/${id}/toggle?isActive=${isActive}`, { method: 'PATCH' })
    updateTag(CACHE_TAGS.regionById(String(id)))
    updateTag(CACHE_TAGS.regions)
    
return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to toggle region'

    console.error('[toggleRegionAction]', message)
    
return { success: false, error: message }
  }
}
