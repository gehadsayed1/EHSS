'use server'

import { updateTag } from 'next/cache'

import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import { requirePermission } from '@/features/permissions/utils/requirePermission'
import type {
  CreatePermitPayload,
  UpdatePermitRequirementPayload
} from '@/services/operations-safety-services/workPermits'

const EP = ENDPOINT_PATHS.operationsSafety.workPermits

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

export async function createWorkPermitAction(payload: CreatePermitPayload) {
  try {
    await requirePermission('Permits.Create')

    const result = await serverFetch(EP.permits.create, {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.workPermits)
    
return { success: true, data: result }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}

export async function deleteWorkPermitAction(id: string) {
  try {
    await requirePermission('Permits.Delete')
    await serverFetch<void>(EP.permits.delete(id), { method: 'DELETE' })
    updateTag(CACHE_TAGS.workPermits)
    updateTag(CACHE_TAGS.workPermitById(id))
    
return { success: true }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}

export async function signDeptHeadAction(id: string, signature: string) {
  try {
    await requirePermission('Permits.Approve')
    await serverFetch<void>(EP.permits.signDeptHead(id), {
      method: 'POST',
      body: JSON.stringify(signature)
    })
    updateTag(CACHE_TAGS.workPermits)
    updateTag(CACHE_TAGS.workPermitById(id))
    
return { success: true }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}

export async function signGroupSupervisorAction(id: string, signature: string) {
  try {
    await requirePermission('Permits.Approve')
    await serverFetch<void>(EP.permits.signGroupSupervisor(id), {
      method: 'POST',
      body: JSON.stringify(signature)
    })
    updateTag(CACHE_TAGS.workPermits)
    updateTag(CACHE_TAGS.workPermitById(id))
    
return { success: true }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}

export async function signSafetySupervisorAction(id: string, signature: string) {
  try {
    await requirePermission('Permits.Approve')
    await serverFetch<void>(EP.permits.signSafetySupervisor(id), {
      method: 'POST',
      body: JSON.stringify(signature)
    })
    updateTag(CACHE_TAGS.workPermits)
    updateTag(CACHE_TAGS.workPermitById(id))
    
return { success: true }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}

export async function signExecutorCompletionAction(id: string, signature: string) {
  try {
    await requirePermission('Permits.Close')
    await serverFetch<void>(EP.permits.signExecutorCompletion(id), {
      method: 'POST',
      body: JSON.stringify(signature)
    })
    updateTag(CACHE_TAGS.workPermits)
    updateTag(CACHE_TAGS.workPermitById(id))
    
return { success: true }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}

export async function signSafetyManagerAction(id: string, signature: string) {
  try {
    await requirePermission('Permits.Approve')
    await serverFetch<void>(EP.permits.signSafetyManager(id), {
      method: 'POST',
      body: JSON.stringify(signature)
    })
    updateTag(CACHE_TAGS.workPermits)
    updateTag(CACHE_TAGS.workPermitById(id))
    
return { success: true }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}

export async function updatePermitStatusAction(id: string, status: string) {
  try {
    await requirePermission('Permits.Approve')
    await serverFetch<void>(EP.permits.status(id), {
      method: 'PATCH',
      body: JSON.stringify({ permitId: id, status })
    })
    updateTag(CACHE_TAGS.workPermits)
    updateTag(CACHE_TAGS.workPermitById(id))
    
return { success: true }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}

export async function startWorkAction(id: string, signature: string) {
  try {
    await requirePermission('Permits.Approve')
    await serverFetch<void>(EP.permits.startWork(id), {
      method: 'POST',
      body: JSON.stringify(signature)
    })
    updateTag(CACHE_TAGS.workPermits)
    updateTag(CACHE_TAGS.workPermitById(id))
    
return { success: true }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}

export async function acknowledgeWorkerAction(permitId: string, workerId: string, signature: string) {
  try {
    await requirePermission('Permits.Edit')
    await serverFetch<void>(EP.workers.acknowledge(permitId, workerId), {
      method: 'POST',
      body: JSON.stringify(signature)
    })
    updateTag(CACHE_TAGS.workPermits)
    updateTag(CACHE_TAGS.workPermitById(permitId))
    
return { success: true }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}

export async function updatePermitRequirementAction(
  permitId: string,
  requirementId: string,
  payload: UpdatePermitRequirementPayload
) {
  try {
    await requirePermission('Permits.Edit')
    await serverFetch<void>(EP.requirements.update(permitId, requirementId), {
      method: 'PUT',
      body: JSON.stringify({ permitId, requirementId, ...payload })
    })
    updateTag(CACHE_TAGS.workPermits)
    updateTag(CACHE_TAGS.workPermitById(permitId))
    
return { success: true }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}
