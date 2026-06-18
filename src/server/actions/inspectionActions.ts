'use server'

import { updateTag } from 'next/cache'

import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { requirePermission } from '@/features/permissions/utils/requirePermission'
import type { InspectionDataType } from '@/services/operations-safety-services/inspections'

/**
 * Create a new inspection and invalidate relevant cache tags.
 */
export async function createInspectionAction(data: Partial<InspectionDataType>) {
  try {
    await requirePermission('Inspections.Create')


    // The API requires templateId in the URL path
    if (!data.templateId) {
      throw new Error('Template ID is required')
    }

    const result = await serverFetch<InspectionDataType>(`/Inspections/from-template/${data.templateId}`, {
      method: 'POST',
      body: JSON.stringify(data)
    })

    updateTag(CACHE_TAGS.inspections)
    updateTag(CACHE_TAGS.inspectors)

    return { success: true, data: result }
  } catch (error) {
    console.error('Failed to create inspection:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

/**
 * Delete an inspection and invalidate relevant cache tags.
 */
export async function deleteInspectionAction(id: string) {
  try {
    await requirePermission('Inspections.Delete')
    await serverFetch<void>(`/Inspections/${id}`, {
      method: 'DELETE'
    })

    updateTag(CACHE_TAGS.inspections)
    updateTag(CACHE_TAGS.inspectionById(id))

    return { success: true }
  } catch (error) {
    console.error('Failed to delete inspection:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

/**
 * Update an inspection and invalidate relevant cache tags.
 */
export async function updateInspectionAction(id: string, data: Partial<InspectionDataType>) {
  try {
    await requirePermission('Inspections.Edit')


    // Extract only the fields that can be updated - API expects id at root level
    const payload = {
      id: data.id,
      model: {
        location: data.location,
        locationAr: data.locationAr,
        departmentId: data.departmentId,
        inspectorId: data.inspectorId,
        scheduledDate: data.scheduledDate,
        status: typeof data.status === 'string' ? data.status : String(data.status || '')
      }
    }

    const result = await serverFetch<InspectionDataType>(`/Inspections/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.inspections)
    updateTag(CACHE_TAGS.inspectionById(id))

    return { success: true, data: result }
  } catch (error) {
    console.error('Failed to update inspection:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

/**
 * Start an inspection and invalidate relevant cache tags.
 */
export async function inspectionStartAction(inspectionId: string) {
  try {
    await requirePermission('Inspections.Approve')

    const result = await serverFetch<InspectionDataType>(`/Inspections/${inspectionId}/start`, {
      method: 'POST'
    })

    updateTag(CACHE_TAGS.inspections)
    updateTag(CACHE_TAGS.inspectionById(inspectionId))

    return { success: true, data: result }
  } catch (error) {
    console.error('Failed to start inspection:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}
