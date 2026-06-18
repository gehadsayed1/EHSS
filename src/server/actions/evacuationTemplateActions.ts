'use server'

/**
 * Evacuation Templates — Server Actions (Mutation Boundary)
 *
 * RULES:
 *   ✔ 'use server' directive
 *   ✔ serverFetch for all API calls (never axiosInstance)
 *   ✔ updateTag(CACHE_TAGS.*) after every mutation
 *   ✔ Returns { success: true, data } | { success: false, error: string }
 *
 * Invalidation map:
 *   createEvacuationTemplateAction → evacuationTemplates
 *   updateEvacuationTemplateAction → evacuationTemplates, evacuationTemplateById(id)
 *   deleteEvacuationTemplateAction → evacuationTemplates
 *   toggleEvacuationTemplateAction → evacuationTemplates, evacuationTemplateById(id)
 */

import { updateTag } from 'next/cache'

import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import { requirePermission } from '@/features/permissions/utils/requirePermission'
import type {
  EvacuationTemplateDto,
  CreateEvacuationTemplatePayload,
  UpdateEvacuationTemplatePayload
} from '@/views/smss/module2/evacuations/types/evacuation-contracts'

const EP = ENDPOINT_PATHS.evacuation.templates

export async function createEvacuationTemplateAction(payload: CreateEvacuationTemplatePayload) {
  try {
    await requirePermission('Evacuation.Templates.Manage')

    const result = await serverFetch<EvacuationTemplateDto>(EP.create, {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.evacuationTemplates)
    
return { success: true, data: result }
  } catch (error) {
    console.error('[evacuationTemplateActions] createEvacuationTemplateAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function updateEvacuationTemplateAction(id: string, payload: UpdateEvacuationTemplatePayload) {
  try {
    await requirePermission('Evacuation.Templates.Manage')

    const result = await serverFetch<EvacuationTemplateDto>(EP.update(id), {
      method: 'PUT',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.evacuationTemplates)
    updateTag(CACHE_TAGS.evacuationTemplateById(id))
    
return { success: true, data: result }
  } catch (error) {
    console.error('[evacuationTemplateActions] updateEvacuationTemplateAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function deleteEvacuationTemplateAction(id: string) {
  try {
    await requirePermission('Evacuation.Templates.Manage')
    await serverFetch<void>(EP.delete(id), { method: 'DELETE' })
    updateTag(CACHE_TAGS.evacuationTemplates)
    
return { success: true }
  } catch (error) {
    console.error('[evacuationTemplateActions] deleteEvacuationTemplateAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function toggleEvacuationTemplateAction(id: string, isActive: boolean) {
  try {
    await requirePermission('Evacuation.Templates.Manage')
    await serverFetch<void>(EP.toggle(id, isActive), { method: 'PATCH' })
    updateTag(CACHE_TAGS.evacuationTemplates)
    updateTag(CACHE_TAGS.evacuationTemplateById(id))
    
return { success: true }
  } catch (error) {
    console.error('[evacuationTemplateActions] toggleEvacuationTemplateAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}
