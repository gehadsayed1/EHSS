'use server'

/**
 * EHS Environmental Case Types — Server Actions (Mutation Boundary)
 *
 * RULES (enforced by architecture):
 *   ✔ 'use server' directive on every action
 *   ✔ serverFetch for all API calls (never axiosInstance)
 *   ✔ updateTag(CACHE_TAGS.*) after every mutation — NO inline strings
 *   ✔ Returns { success: true, data } | { success: false, error: string }
 *
 * Invalidation map:
 *   createCaseTypeAction → envCaseTypes
 *   updateCaseTypeAction → envCaseTypes
 *   deleteCaseTypeAction → envCaseTypes
 */

import { updateTag } from 'next/cache'

import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import { requirePermission } from '@/features/permissions/utils/requirePermission'
import type {
  CaseTypeDetailType,
  CreateCaseTypePayload,
  UpdateCaseTypePayload
} from '@/services/operations-safety-services/environmental'

const EP = ENDPOINT_PATHS.operationsSafety.environmental

export async function createCaseTypeAction(payload: CreateCaseTypePayload) {
  try {
    await requirePermission('Environmental.Templates.Manage')

    const result = await serverFetch<CaseTypeDetailType>(EP.caseTypes.create, {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.envCaseTypes)
    
return { success: true, data: result }
  } catch (error) {
    console.error('[environmentalCaseTypeActions] createCaseTypeAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function updateCaseTypeAction(id: string, payload: UpdateCaseTypePayload) {
  try {
    await requirePermission('Environmental.Templates.Manage')

    const result = await serverFetch<CaseTypeDetailType>(EP.caseTypes.update(id), {
      method: 'PUT',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.envCaseTypes)
    
return { success: true, data: result }
  } catch (error) {
    console.error('[environmentalCaseTypeActions] updateCaseTypeAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function deleteCaseTypeAction(id: string) {
  try {
    await requirePermission('Environmental.Templates.Manage')
    await serverFetch<void>(EP.caseTypes.delete(id), { method: 'DELETE' })
    updateTag(CACHE_TAGS.envCaseTypes)
    
return { success: true }
  } catch (error) {
    console.error('[environmentalCaseTypeActions] deleteCaseTypeAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}
