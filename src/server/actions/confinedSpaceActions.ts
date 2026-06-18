'use server'

import { updateTag } from 'next/cache'

import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import { requirePermission } from '@/features/permissions/utils/requirePermission'
import type {
  ConfinedSpacePermitDetailType,
  CreatePermitPayload,
  UpdatePermitPayload,
  AcknowledgeWorkerPayload,
  CompleteWorkerPayload,
  CreateGasReadingPayload,
  UpdatePermitStatusPayload
} from '@/services/operations-safety-services/confinedSpace'

const EP = ENDPOINT_PATHS.operationsSafety.confinedSpace

export async function createPermitAction(payload: CreatePermitPayload) {
  try {
    await requirePermission('ConfinedSpaces.Create')

    const result = await serverFetch<ConfinedSpacePermitDetailType>(EP.permits.create, {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.confinedSpaces)
    
return { success: true, data: result }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function updatePermitAction(id: string, payload: UpdatePermitPayload) {
  try {
    await requirePermission('ConfinedSpaces.Approve')

    const result = await serverFetch<ConfinedSpacePermitDetailType>(EP.permits.update(id), {
      method: 'PUT',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.confinedSpaces)
    updateTag(CACHE_TAGS.confinedSpaceById(id))
    
return { success: true, data: result }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function deletePermitAction(id: string) {
  try {
    await requirePermission('ConfinedSpaces.Create')
    await serverFetch<void>(EP.permits.delete(id), { method: 'DELETE' })
    updateTag(CACHE_TAGS.confinedSpaces)
    updateTag(CACHE_TAGS.confinedSpaceById(id))
    
return { success: true }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

function extractError(error: unknown): string {
  const message = error instanceof Error ? error.message : 'Unknown error'

  try {
    const match = message.match(/-\s*(\{.*\})\s*$/)

    if (match) {
      const parsed = JSON.parse(match[1])

      
return parsed.message || parsed.title || message
    }
  } catch {}

  
return message
}

export async function signSafetySupervisorAction(id: string, signature: string) {
  try {
    await requirePermission('ConfinedSpaces.Approve')

    const result = await serverFetch<ConfinedSpacePermitDetailType>(EP.permits.signSafetySupervisor(id), {
      method: 'POST',
      body: JSON.stringify(signature)
    })

    updateTag(CACHE_TAGS.confinedSpaces)
    updateTag(CACHE_TAGS.confinedSpaceById(id))
    
return { success: true, data: result }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}

export async function startWorkAction(id: string, signature: string) {
  try {
    await requirePermission('ConfinedSpaces.Approve')

    const result = await serverFetch<ConfinedSpacePermitDetailType>(EP.permits.startWork(id), {
      method: 'POST',
      body: JSON.stringify(signature)
    })

    updateTag(CACHE_TAGS.confinedSpaces)
    updateTag(CACHE_TAGS.confinedSpaceById(id))
    
return { success: true, data: result }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}

export async function completeWorkAction(id: string, signature: string) {
  try {
    await requirePermission('ConfinedSpaces.Close')

    const result = await serverFetch<ConfinedSpacePermitDetailType>(EP.permits.completeWork(id), {
      method: 'POST',
      body: JSON.stringify(signature)
    })

    updateTag(CACHE_TAGS.confinedSpaces)
    updateTag(CACHE_TAGS.confinedSpaceById(id))
    
return { success: true, data: result }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}

export async function closePermitAction(id: string, signature: string) {
  try {
    await requirePermission('ConfinedSpaces.Close')

    const result = await serverFetch<ConfinedSpacePermitDetailType>(EP.permits.close(id), {
      method: 'POST',
      body: JSON.stringify(signature)
    })

    updateTag(CACHE_TAGS.confinedSpaces)
    updateTag(CACHE_TAGS.confinedSpaceById(id))
    updateTag(CACHE_TAGS.confinedSpaceStatistics)
    
return { success: true, data: result }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}

export async function acknowledgeWorkerAction(permitId: string, payload: AcknowledgeWorkerPayload) {
  try {
    const result = await serverFetch<void>(EP.workers.acknowledge(permitId), {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.confinedSpaces)
    updateTag(CACHE_TAGS.confinedSpaceById(permitId))
    
return { success: true, data: result }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function completeWorkerAction(permitId: string, payload: CompleteWorkerPayload) {
  try {
    const result = await serverFetch<void>(EP.workers.complete(permitId), {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.confinedSpaces)
    updateTag(CACHE_TAGS.confinedSpaceById(permitId))
    
return { success: true, data: result }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function updatePermitStatusAction(id: string, payload: UpdatePermitStatusPayload) {
  try {
    await requirePermission('ConfinedSpaces.Approve')

    const result = await serverFetch<ConfinedSpacePermitDetailType>(EP.permits.updateStatus(id), {
      method: 'PATCH',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.confinedSpaces)
    updateTag(CACHE_TAGS.confinedSpaceById(id))
    
return { success: true, data: result }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}

export async function createGasReadingAction(payload: CreateGasReadingPayload) {
  try {
    const result = await serverFetch<void>(EP.gasReadings.create, {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.confinedSpaces)
    updateTag(CACHE_TAGS.confinedSpaceById(payload.permitId))
    
return { success: true, data: result }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}
