'use server'

import { updateTag } from 'next/cache'

import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import { requirePermission } from '@/features/permissions/utils/requirePermission'
import type {
  ConfinedSpaceTemplateDetailType,
  CreateTemplatePayload,
  UpdateTemplatePayload
} from '@/services/operations-safety-services/confinedSpace'

const EP = ENDPOINT_PATHS.operationsSafety.confinedSpace

export async function createConfinedSpaceTemplateAction(payload: CreateTemplatePayload) {
  try {
    await requirePermission('ConfinedSpaces.Templates.Manage')

    const result = await serverFetch<ConfinedSpaceTemplateDetailType>(EP.templates.create, {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.confinedSpaceTemplates)

    return { success: true, data: result }
  } catch (error) {
    console.error('[confinedSpaceTemplateActions] createTemplateAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function updateConfinedSpaceTemplateAction(id: string, payload: UpdateTemplatePayload) {
  try {
    await requirePermission('ConfinedSpaces.Templates.Manage')

    const result = await serverFetch<ConfinedSpaceTemplateDetailType>(EP.templates.update(id), {
      method: 'PUT',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.confinedSpaceTemplates)

    return { success: true, data: result }
  } catch (error) {
    console.error('[confinedSpaceTemplateActions] updateTemplateAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function deleteConfinedSpaceTemplateAction(id: string) {
  try {
    await requirePermission('ConfinedSpaces.Templates.Manage')
    await serverFetch<void>(EP.templates.delete(id), { method: 'DELETE' })

    updateTag(CACHE_TAGS.confinedSpaceTemplates)

    return { success: true }
  } catch (error) {
    console.error('[confinedSpaceTemplateActions] deleteTemplateAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function toggleConfinedSpaceTemplateAction(id: string, isActive: boolean) {
  try {
    await requirePermission('ConfinedSpaces.Templates.Manage')
    await serverFetch<void>(`${EP.templates.toggle(id)}?isActive=${isActive}`, { method: 'PATCH' })

    updateTag(CACHE_TAGS.confinedSpaceTemplates)

    return { success: true }
  } catch (error) {
    console.error('[confinedSpaceTemplateActions] toggleTemplateAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}
