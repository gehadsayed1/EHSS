'use server'

import { updateTag } from 'next/cache'

import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import { requirePermission } from '@/features/permissions/utils/requirePermission'
import type {
  CreatePermitTemplatePayload,
  UpdatePermitTemplatePayload,
  CreatePermitTypePayload,
  UpdatePermitTypePayload
} from '@/services/operations-safety-services/workPermits'

const EP = ENDPOINT_PATHS.operationsSafety.workPermits

export async function createWorkPermitTemplateAction(payload: CreatePermitTemplatePayload) {
  try {
    await requirePermission('Permits.Create')

    const result = await serverFetch(EP.templates.create, {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.workPermitTemplates)
    
return { success: true, data: result }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function updateWorkPermitTemplateAction(id: string, payload: UpdatePermitTemplatePayload) {
  try {
    await requirePermission('Permits.Create')

    const result = await serverFetch(EP.templates.update(id), {
      method: 'PUT',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.workPermitTemplates)
    
return { success: true, data: result }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function deleteWorkPermitTemplateAction(id: string) {
  try {
    await requirePermission('Permits.Create')
    await serverFetch<void>(EP.templates.delete(id), { method: 'DELETE' })
    updateTag(CACHE_TAGS.workPermitTemplates)
    
return { success: true }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function toggleWorkPermitTemplateAction(id: string, isActive: boolean) {
  try {
    await requirePermission('Permits.Create')
    await serverFetch<void>(`${EP.templates.toggle(id)}?isActive=${isActive}`, { method: 'PATCH' })
    updateTag(CACHE_TAGS.workPermitTemplates)
    
return { success: true }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function createWorkPermitTypeAction(payload: CreatePermitTypePayload) {
  try {
    await requirePermission('Permits.Create')

    const result = await serverFetch(EP.types.create, {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.workPermitTypes)
    
return { success: true, data: result }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function updateWorkPermitTypeAction(id: number, payload: UpdatePermitTypePayload) {
  try {
    await requirePermission('Permits.Create')

    const result = await serverFetch(EP.types.update(id), {
      method: 'PUT',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.workPermitTypes)
    
return { success: true, data: result }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function deleteWorkPermitTypeAction(id: number) {
  try {
    await requirePermission('Permits.Create')
    await serverFetch<void>(EP.types.delete(id), { method: 'DELETE' })
    updateTag(CACHE_TAGS.workPermitTypes)
    
return { success: true }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}
