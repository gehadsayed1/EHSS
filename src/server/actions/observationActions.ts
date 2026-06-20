'use server'

import { updateTag } from 'next/cache'

import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import { requirePermission } from '@/features/permissions/utils/requirePermission'
import type { ObservationListItemDTO } from '@/server/queries/observationQueries'

const EP = ENDPOINT_PATHS.observation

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

export interface CreateObservationPayload {
  type: number
  location: string
  locationAr: string | null
  description: string
  descriptionAr: string | null
  reporterSignature: string
}

export async function createObservationAction(payload: CreateObservationPayload) {
  try {
    await requirePermission('Observations.Create')

    const result = await serverFetch<ObservationListItemDTO>(EP.create, {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.observations)
    updateTag(CACHE_TAGS.observationStats)
    
return { success: true, data: result }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}

export interface ReviewObservationPayload {
  urgency: number
  assignedToUserId: string | null
  assignedToDepartmentId: string | null
  dueDate: string | null
  correctiveAction: string | null
  correctiveActionAr: string | null
  reviewerNotes: string | null
  isApproved: boolean
  rejectionReason: string | null
}

export async function reviewObservationAction(id: string, payload: ReviewObservationPayload) {
  try {
    await requirePermission('Observations.Review')

      const result = await serverFetch<ObservationListItemDTO>(EP.review(id), {
        method: 'POST',
        body: JSON.stringify({ ...payload, observationId: id })
      })

    updateTag(CACHE_TAGS.observations)
    updateTag(CACHE_TAGS.observationById(id))
    
return { success: true, data: result }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}

export interface CompleteObservationPayload {
  completionSignature: string
  actionNote?: string | null
  actionSource?: number | null
  actionNumber?: string | null
}

export async function completeObservationAction(id: string, payload: CompleteObservationPayload) {
  try {
    await requirePermission('Observations.Create')

    const result = await serverFetch<ObservationListItemDTO>(EP.complete(id), {
      method: 'POST',
      body: JSON.stringify({
        observationId: id,
        completionSignature: payload.completionSignature,
        actionNote: payload.actionNote ?? null,
        actionSource: payload.actionSource ?? null,
        actionNumber: payload.actionNumber ?? null
      })
    })

    updateTag(CACHE_TAGS.observations)
    updateTag(CACHE_TAGS.observationById(id))
    
return { success: true, data: result }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}

export async function closeObservationAction(id: string) {
  try {
    await requirePermission('Observations.Close')

    const result = await serverFetch<ObservationListItemDTO>(EP.close(id), {
      method: 'POST'
    })

    updateTag(CACHE_TAGS.observations)
    updateTag(CACHE_TAGS.observationById(id))
    updateTag(CACHE_TAGS.observationStats)
    
return { success: true, data: result }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}

export async function deleteObservationAction(id: string) {
  try {
    await requirePermission('Observations.Create')

    const result = await serverFetch<{ success: boolean }>(`${EP.list}/${id}`, {
      method: 'DELETE'
    })

    updateTag(CACHE_TAGS.observations)
    updateTag(CACHE_TAGS.observationById(id))
    updateTag(CACHE_TAGS.observationStats)
    
return { success: true, data: result }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}

export async function uploadAttachmentAction(observationId: string, formData: FormData) {
  try {
    await requirePermission('Observations.Edit')

    const result = await serverFetch<AttachmentResult>(EP.attachments.upload(observationId), {
      method: 'POST',
      body: formData
    })

    updateTag(CACHE_TAGS.observations)
    updateTag(CACHE_TAGS.observationById(observationId))
    
return { success: true, data: result }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}

interface AttachmentResult {
  id: string
  fileName: string
}

export async function deleteAttachmentAction(observationId: string, attachmentId: string) {
  try {
    await requirePermission('Observations.Edit')
    await serverFetch<void>(EP.attachments.delete(attachmentId), { method: 'DELETE' })
    updateTag(CACHE_TAGS.observations)
    updateTag(CACHE_TAGS.observationById(observationId))
    
return { success: true }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}
