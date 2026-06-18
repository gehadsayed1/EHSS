'use server'

import { updateTag } from 'next/cache'

import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import { requirePermission } from '@/features/permissions/utils/requirePermission'
import type { TaskListItemDTO } from '@/server/queries/taskQueries'

const EP = ENDPOINT_PATHS.task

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

export interface CreateTaskPayload {
  model: string
  title: string
  titleAr: string
  source: number
  sourceId: string | null
  location: string
  locationAr: string | null
  description: string
  descriptionAr: string | null
  priority: number | null
  dueDate: string | null
}

export async function createTaskAction(payload: Omit<CreateTaskPayload, 'model'>) {
  try {
    await requirePermission('Tasks.Create')

    const result = await serverFetch<TaskListItemDTO>(EP.create, {
      method: 'POST',
      body: JSON.stringify({ model: '', ...payload })
    })

    updateTag(CACHE_TAGS.tasks)
    
return { success: true, data: result }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}

export interface ReviewTaskPayload {
  assignedToUserId: string | null
  assignedToDepartmentId: string | null
  dueDate: string | null
  reviewerNotes: string | null
  priority: number | null
}

export async function reviewTaskAction(id: string, payload: ReviewTaskPayload) {
  try {
    await requirePermission('Tasks.Edit')
    const { fetchTaskById } = await import('@/server/queries/taskQueries')
    const current = await fetchTaskById(id)

    const body = {
      model: '',
      id: current.id,
      taskNumber: current.taskNumber,
      title: current.title,
      titleAr: current.titleAr,
      description: current.description,
      descriptionAr: current.descriptionAr ?? '',
      source: current.source,
      sourceId: current.sourceReferenceId,
      status: current.status,
      location: current.location ?? '',
      locationAr: current.locationAr ?? '',
      priority: payload.priority ?? current.priority ?? 0,
      dueDate: payload.dueDate ?? current.dueDate,
      startDate: null,
      assignedToUserId: payload.assignedToUserId,
      assignedToDepartmentId: payload.assignedToDepartmentId
    }

    const result = await serverFetch<TaskListItemDTO>(EP.update(id), {
      method: 'PUT',
      body: JSON.stringify(body)
    })

    updateTag(CACHE_TAGS.tasks)
    updateTag(CACHE_TAGS.taskById(id))
    
return { success: true, data: result }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}

export async function completeTaskAction(id: string, payload: { taskId: string; signature: string }) {
  try {
    await requirePermission('Tasks.Complete')
    const { fetchTaskById } = await import('@/server/queries/taskQueries')
    const current = await fetchTaskById(id)

    const result = await serverFetch<TaskListItemDTO>(EP.complete(id), {
      method: 'POST',
      body: JSON.stringify({ ...payload, taskNumber: current.taskNumber })
    })

    updateTag(CACHE_TAGS.tasks)
    updateTag(CACHE_TAGS.taskById(id))
    
return { success: true, data: result }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}

export async function approveTaskAction(id: string, payload: {
  taskId: string
  signature: string
  rating?: number | null
  ratingNotes?: string | null
  ratingNotesAr?: string | null
}) {
  try {
    await requirePermission('Tasks.Approve')
    const { fetchTaskById } = await import('@/server/queries/taskQueries')
    const current = await fetchTaskById(id)

    const body: Record<string, unknown> = {
      taskId: payload.taskId,
      signature: payload.signature,
      taskNumber: current.taskNumber
    }

    if (payload.rating !== undefined && payload.rating !== null) {
      body.rating = payload.rating
    }

    if (payload.ratingNotes !== undefined && payload.ratingNotes !== null) {
      body.ratingNotes = payload.ratingNotes
    }

    if (payload.ratingNotesAr !== undefined && payload.ratingNotesAr !== null) {
      body.ratingNotesAr = payload.ratingNotesAr
    }

    const result = await serverFetch<TaskListItemDTO>(EP.approve(id), {
      method: 'POST',
      body: JSON.stringify(body)
    })

    updateTag(CACHE_TAGS.tasks)
    updateTag(CACHE_TAGS.taskById(id))

return { success: true, data: result }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}

export interface ReassignTaskPayload {
  assignedToUserId?: string | null
  assignedToDepartmentId?: string | null
}

export async function reassignTaskAction(id: string, payload: ReassignTaskPayload) {
  try {
    await requirePermission('Tasks.Reassign')
    const { fetchTaskById } = await import('@/server/queries/taskQueries')
    const current = await fetchTaskById(id)

    const body = {
      model: '',
      id: current.id,
      taskNumber: current.taskNumber,
      title: current.title,
      titleAr: current.titleAr,
      description: current.description,
      descriptionAr: current.descriptionAr ?? '',
      source: current.source,
      sourceId: current.sourceReferenceId,
      status: current.status,
      location: current.location ?? '',
      locationAr: current.locationAr ?? '',
      priority: current.priority ?? 0,
      dueDate: current.dueDate,
      startDate: null,
      assignedToUserId: payload.assignedToUserId ?? current.assignedToUserId,
      assignedToDepartmentId: payload.assignedToDepartmentId ?? current.assignedToDepartmentId
    }

    const result = await serverFetch<TaskListItemDTO>(EP.update(id), {
      method: 'PUT',
      body: JSON.stringify(body)
    })

    updateTag(CACHE_TAGS.tasks)
    updateTag(CACHE_TAGS.taskById(id))

return { success: true, data: result }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}

export async function deleteTaskAction(id: string) {
  try {
    await requirePermission('Tasks.Delete')

    const result = await serverFetch<{ success: boolean }>(`${EP.list}/${id}`, {
      method: 'DELETE'
    })

    updateTag(CACHE_TAGS.tasks)
    updateTag(CACHE_TAGS.taskById(id))
    
return { success: true, data: result }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}

export async function uploadTaskAttachmentAction(taskId: string, formData: FormData) {
  try {
    await requirePermission('Tasks.Edit')

    const result = await serverFetch<AttachmentResult>(EP.attachments.upload(taskId), {
      method: 'POST',
      body: formData
    })

    updateTag(CACHE_TAGS.tasks)
    updateTag(CACHE_TAGS.taskById(taskId))
    
return { success: true, data: result }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}

interface AttachmentResult {
  id: string
  fileName: string
}

export async function deleteTaskAttachmentAction(taskId: string, attachmentId: string) {
  try {
    await requirePermission('Tasks.Edit')
    await serverFetch<void>(EP.attachments.delete(attachmentId), { method: 'DELETE' })
    updateTag(CACHE_TAGS.tasks)
    updateTag(CACHE_TAGS.taskById(taskId))
    
return { success: true }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}
