'use server'

/**
 * EHS Environmental Templates — Server Actions (Mutation Boundary)
 *
 * RULES (enforced by architecture):
 *   ✔ 'use server' directive on every action
 *   ✔ serverFetch for all API calls (never axiosInstance)
 *   ✔ updateTag(CACHE_TAGS.*) after every mutation — NO inline strings
 *   ✔ Returns { success: true, data } | { success: false, error: string }
 *
 * Invalidation map:
 *   createTemplateAction → envTemplates
 *   updateTemplateAction → envTemplates
 *   deleteTemplateAction → envTemplates
 */

import { updateTag } from 'next/cache'

import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import { requirePermission } from '@/features/permissions/utils/requirePermission'
import type {
  EnvironmentalTemplateDetailType,
  CreateTemplatePayload,
  UpdateTemplatePayload
} from '@/services/operations-safety-services/environmental'

const EP = ENDPOINT_PATHS.operationsSafety.environmental

// ─── Template Actions ─────────────────────────────────────────────────────────

/**
 * Create a new EHS template with predefined requirements.
 */
export async function createTemplateAction(payload: CreateTemplatePayload) {
  try {
    await requirePermission('Environmental.Templates.Manage')

    const result = await serverFetch<EnvironmentalTemplateDetailType>(EP.templates.create, {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.envTemplates)

    return { success: true, data: result }
  } catch (error) {
    console.error('[environmentalTemplateActions] createTemplateAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

/**
 * Update an existing EHS template (metadata + requirements list).
 * Editing a template does NOT affect existing cases — only future cases.
 */
export async function updateTemplateAction(id: string, payload: UpdateTemplatePayload) {
  try {
    await requirePermission('Environmental.Templates.Manage')

    const result = await serverFetch<EnvironmentalTemplateDetailType>(EP.templates.update(id), {
      method: 'PUT',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.envTemplates)

    return { success: true, data: result }
  } catch (error) {
    console.error('[environmentalTemplateActions] updateTemplateAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

/**
 * Delete an EHS template.
 * Only affects future case creation — existing cases are not impacted.
 */
export async function deleteTemplateAction(id: string) {
  try {
    await requirePermission('Environmental.Templates.Manage')
    await serverFetch<void>(EP.templates.delete(id), { method: 'DELETE' })

    updateTag(CACHE_TAGS.envTemplates)

    return { success: true }
  } catch (error) {
    console.error('[environmentalTemplateActions] deleteTemplateAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}
