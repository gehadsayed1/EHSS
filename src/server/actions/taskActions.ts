'use server'

import { updateTag } from 'next/cache'

import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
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
  title: string
  titleAr: string | null
  source: number
  location: string
  locationAr: string | null
  description: string
  descriptionAr: string | null
  priority: number | null
  dueDate: string | null
}

export async function createTaskAction(payload: CreateTaskPayload) {
  try {
    const result = await serverFetch<TaskListItemDTO>(EP.create, {
      method: 'POST',
      body: JSON.stringify(payload)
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
    const result = await serverFetch<TaskListItemDTO>(EP.review(id), {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.tasks)
    updateTag(CACHE_TAGS.taskById(id))
    
return { success: true, data: result }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}

export async function completeTaskAction(id: string) {
  try {
    const result = await serverFetch<TaskListItemDTO>(EP.complete(id), {
      method: 'POST'
    })

    updateTag(CACHE_TAGS.tasks)
    updateTag(CACHE_TAGS.taskById(id))
    
return { success: true, data: result }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}

export async function approveTaskAction(id: string) {
  try {
    const result = await serverFetch<TaskListItemDTO>(EP.approve(id), {
      method: 'POST'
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
    const result = await serverFetch<AttachmentResult>(EP.attachments.upload(taskId), {
      method: 'POST',
      body: formData,
      headers: {}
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
    await serverFetch<void>(EP.attachments.delete(attachmentId), { method: 'DELETE' })
    updateTag(CACHE_TAGS.tasks)
    updateTag(CACHE_TAGS.taskById(taskId))
    
return { success: true }
  } catch (error) {
    return { success: false, error: extractError(error) }
  }
}
