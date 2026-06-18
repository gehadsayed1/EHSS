'use server'

/**
 * City Server Actions.
 */

import { updateTag } from 'next/cache'

import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { requirePermission } from '@/features/permissions/utils/requirePermission'
import type { CityDataType } from '@/services/lookupService'

export interface ActionResult<T = void> {
  success: boolean
  data?: T
  error?: string
}

export async function createCityAction(payload: Partial<CityDataType>): Promise<ActionResult<CityDataType>> {
  try {
    await requirePermission('Users.ManagePermissions')

    const data = await serverFetch<CityDataType>('/Lookup/cities', {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.cities)
    updateTag(CACHE_TAGS.lookupStatistics)
    
return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create city'

    console.error('[createCityAction]', message)
    
return { success: false, error: message }
  }
}

export async function updateCityAction(
  id: number,
  payload: Partial<CityDataType>
): Promise<ActionResult<CityDataType>> {
  try {
    await requirePermission('Users.ManagePermissions')

    const data = await serverFetch<CityDataType>(`/Lookup/cities/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.cityById(String(id)))
    updateTag(CACHE_TAGS.cities)
    
return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update city'

    console.error('[updateCityAction]', message)
    
return { success: false, error: message }
  }
}

export async function deleteCityAction(id: number): Promise<ActionResult> {
  try {
    await requirePermission('Users.ManagePermissions')
    await serverFetch(`/Lookup/cities/${id}`, { method: 'DELETE' })
    updateTag(CACHE_TAGS.cities)
    updateTag(CACHE_TAGS.lookupStatistics)
    
return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete city'

    console.error('[deleteCityAction]', message)
    
return { success: false, error: message }
  }
}

export async function toggleCityAction(id: number, isActive: boolean): Promise<ActionResult> {
  try {
    await requirePermission('Users.ManagePermissions')
    await serverFetch(`/Lookup/cities/${id}/toggle?isActive=${isActive}`, { method: 'PATCH' })
    updateTag(CACHE_TAGS.cityById(String(id)))
    updateTag(CACHE_TAGS.cities)
    
return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to toggle city'

    console.error('[toggleCityAction]', message)
    
return { success: false, error: message }
  }
}
