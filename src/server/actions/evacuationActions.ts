'use server'

/**
 * Evacuation Sub-Module — Server Actions (Mutation Boundary)
 *
 * RULES (enforced by architecture):
 *   ✔ 'use server' directive on every action
 *   ✔ serverFetch for all API calls (never axiosInstance)
 *   ✔ updateTag(CACHE_TAGS.*) after every mutation — NO inline strings
 *   ✔ Returns { success: true, data } | { success: false, error: string }
 *   ✔ Client components call these actions — they NEVER call axios for mutations
 *
 * Invalidation map:
 *   createEvacuationAction      → evacuations
 *   updateEvacuationAction      → evacuations, evacuationById(id)
 *   deleteEvacuationAction      → evacuations
 *   startEvacuationAction       → evacuations, evacuationById(id)
 *   endEvacuationAction         → evacuations, evacuationById(id), evacuationStats
 *   cancelEvacuationAction      → evacuations, evacuationById(id)
 *   completeTeamMemberAction    → evacuationById(id)
 *   createTeamAssignmentAction  → evacuationAssignments
 *   patchTeamAssignmentAction   → evacuationAssignments
 *   deleteTeamAssignmentAction  → evacuationAssignments
 */

import { updateTag } from 'next/cache'

import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import { requirePermission } from '@/features/permissions/utils/requirePermission'
import type {
  EvacuationDetailDto,
  EvacuationAttachmentDto,
  EvacuationCorrectiveActionDto,
  TeamAssignmentDto,
  CreateEvacuationPayload,
  UpdateEvacuationPayload,
  EndEvacuationPayload,
  CreateCorrectiveActionPayload,
  CreateTeamAssignmentPayload
} from '@/views/smss/module2/evacuations/types/evacuation-contracts'
import type { TaskListItemDTO } from '@/server/queries/taskQueries'

const EP = ENDPOINT_PATHS.evacuation
const TASK_EP = ENDPOINT_PATHS.task

// ─── Core CRUD Actions ────────────────────────────────────────────────────────

/**
 * Create a new evacuation.
 */
export async function createEvacuationAction(payload: CreateEvacuationPayload) {
  try {
    await requirePermission('Evacuation.Create')

    const result = await serverFetch<EvacuationDetailDto>(EP.create, {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.evacuations)
    updateTag(CACHE_TAGS.evacuationStats)

    return { success: true, data: result }
  } catch (error) {
    console.error('[evacuationActions] createEvacuationAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

/**
 * Update evacuation metadata (location, description, team members).
 */
export async function updateEvacuationAction(id: string, payload: UpdateEvacuationPayload) {
  try {
    await requirePermission('Evacuation.Edit')

    const result = await serverFetch<EvacuationDetailDto>(EP.update(id), {
      method: 'PUT',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.evacuations)
    updateTag(CACHE_TAGS.evacuationById(id))

    return { success: true, data: result }
  } catch (error) {
    console.error('[evacuationActions] updateEvacuationAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

/**
 * Delete an evacuation.
 */
export async function deleteEvacuationAction(id: string) {
  try {
    await requirePermission('Evacuation.Create')
    await serverFetch(EP.delete(id), { method: 'DELETE' })

    updateTag(CACHE_TAGS.evacuations)
    updateTag(CACHE_TAGS.evacuationStats)

    return { success: true }
  } catch (error) {
    console.error('[evacuationActions] deleteEvacuationAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

// ─── Lifecycle Actions ────────────────────────────────────────────────────────

/**
 * Start an evacuation.
 * Body: ISO date string (startTime).
 */
export async function startEvacuationAction(id: string, startTime: string) {
  try {
    await requirePermission('Evacuation.Start')

    const result = await serverFetch<EvacuationDetailDto>(EP.start(id), {
      method: 'POST',
      body: JSON.stringify(startTime)
    })

    updateTag(CACHE_TAGS.evacuations)
    updateTag(CACHE_TAGS.evacuationById(id))

    return { success: true, data: result }
  } catch (error) {
    console.error('[evacuationActions] startEvacuationAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

/**
 * End an evacuation (mark as completed).
 * Body: EndEvacuationPayload with findings, injury info, and optional correctiveAction.
 * If correctiveAction.assignedToUserId is set, also creates a linked Task module task.
 */
export async function endEvacuationAction(id: string, payload: EndEvacuationPayload) {
  try {
    await requirePermission('Evacuation.End')

    const result = await serverFetch<EvacuationDetailDto>(EP.end(id), {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.evacuations)
    updateTag(CACHE_TAGS.evacuationById(id))
    updateTag(CACHE_TAGS.evacuationStats)

    // Create a linked Task module task if corrective action has an assigned user
    if (payload.correctiveAction?.assignedToUserId) {
      try {
        const now = new Date().toISOString()

        await serverFetch<TaskListItemDTO>(TASK_EP.create, {
          method: 'POST',
          body: JSON.stringify({
            title: `Evacuation Corrective Action - #${result.evacuationNumber}`,
            titleAr: `إجراء تصحيحي للإخلاء - #${result.evacuationNumber}`,
            description: payload.correctiveAction.description ?? '',
            descriptionAr: null,
            source: 0,
            sourceId: id,
            assignedToUserId: payload.correctiveAction.assignedToUserId,
            assignedToDepartmentId: null,
            startDate: now,
            dueDate: now
          })
        })

        updateTag(CACHE_TAGS.tasks)
      } catch (taskError) {
        console.error('[evacuationActions] Failed to create linked task:', taskError)
      }
    }

    return { success: true, data: result }
  } catch (error) {
    console.error('[evacuationActions] endEvacuationAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

/**
 * Cancel an evacuation.
 * Body: reason string.
 */
export async function cancelEvacuationAction(id: string, reason: string) {
  try {
    await requirePermission('Evacuation.Cancel')
    await serverFetch(EP.cancel(id), {
      method: 'POST',
      body: JSON.stringify(reason)
    })

    updateTag(CACHE_TAGS.evacuations)
    updateTag(CACHE_TAGS.evacuationById(id))
    updateTag(CACHE_TAGS.evacuationStats)

    return { success: true }
  } catch (error) {
    console.error('[evacuationActions] cancelEvacuationAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

// ─── Team Member Actions ──────────────────────────────────────────────────────

/**
 * Mark a team member's procedures as completed.
 */
export async function completeTeamMemberAction(evacuationId: string, memberId: string) {
  try {
    await requirePermission('Evacuation.Start')
    await serverFetch(EP.completeMember(evacuationId, memberId), {
      method: 'POST'
    })

    updateTag(CACHE_TAGS.evacuationById(evacuationId))

    return { success: true }
  } catch (error) {
    console.error('[evacuationActions] completeTeamMemberAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

// ─── Team Assignment Admin Actions ────────────────────────────────────────────

/**
 * Create a new team assignment (admin).
 */
export async function createTeamAssignmentAction(payload: CreateTeamAssignmentPayload) {
  try {
    await requirePermission('Evacuation.Team.Assign')

    const result = await serverFetch<TeamAssignmentDto>(EP.createTeamAssignment, {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.evacuationAssignments)

    return { success: true, data: result }
  } catch (error) {
    console.error('[evacuationActions] createTeamAssignmentAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

/**
 * Toggle a team assignment active/inactive (PATCH).
 */
export async function patchTeamAssignmentAction(id: string, isActive: boolean) {
  try {
    await requirePermission('Evacuation.Team.Assign')
    await serverFetch(EP.patchTeamAssignment(id, isActive), {
      method: 'PATCH'
    })

    updateTag(CACHE_TAGS.evacuationAssignments)

    return { success: true }
  } catch (error) {
    console.error('[evacuationActions] patchTeamAssignmentAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

/**
 * Delete a team assignment (admin).
 */
export async function deleteTeamAssignmentAction(id: string) {
  try {
    await requirePermission('Evacuation.Team.Assign')
    await serverFetch(EP.deleteTeamAssignment(id), {
      method: 'DELETE'
    })

    updateTag(CACHE_TAGS.evacuationAssignments)

    return { success: true }
  } catch (error) {
    console.error('[evacuationActions] deleteTeamAssignmentAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

// ─── Attachment Actions ────────────────────────────────────────────────────────

/**
 * Upload an attachment to an evacuation.
 * Body: FormData with 'file' field (multipart/form-data).
 */
export async function uploadEvacuationAttachmentAction(evacuationId: string, formData: FormData) {
  try {
    await requirePermission('Evacuation.Edit')

    const result = await serverFetch<EvacuationAttachmentDto>(EP.attachments.upload(evacuationId), {
      method: 'POST',
      body: formData
    })

    updateTag(CACHE_TAGS.evacuationAttachments(evacuationId))
    updateTag(CACHE_TAGS.evacuationById(evacuationId))

    return { success: true, data: result }
  } catch (error) {
    console.error('[evacuationActions] uploadEvacuationAttachmentAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

/**
 * Delete an attachment from an evacuation.
 */
export async function deleteEvacuationAttachmentAction(evacuationId: string, attachmentId: string) {
  try {
    await requirePermission('Evacuation.Edit')

    await serverFetch(EP.attachments.delete(attachmentId), { method: 'DELETE' })

    updateTag(CACHE_TAGS.evacuationAttachments(evacuationId))
    updateTag(CACHE_TAGS.evacuationById(evacuationId))

    return { success: true }
  } catch (error) {
    console.error('[evacuationActions] deleteEvacuationAttachmentAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

// ─── Corrective Action Actions ─────────────────────────────────────────────────

/**
 * Create a corrective action for an evacuation (called when ending or after).
 */
export async function createCorrectiveActionAction(
  evacuationId: string,
  payload: CreateCorrectiveActionPayload
) {
  try {
    await requirePermission('Evacuation.End')

    const result = await serverFetch<EvacuationCorrectiveActionDto>(
      EP.correctiveActions.create(evacuationId),
      {
        method: 'POST',
        body: JSON.stringify(payload)
      }
    )

    updateTag(CACHE_TAGS.evacuationCorrectiveActions(evacuationId))
    updateTag(CACHE_TAGS.evacuationById(evacuationId))

    return { success: true, data: result }
  } catch (error) {
    console.error('[evacuationActions] createCorrectiveActionAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

/**
 * Mark a corrective action as completed.
 */
export async function completeCorrectiveActionAction(actionId: string, evacuationId: string) {
  try {
    await requirePermission('Evacuation.Edit')

    await serverFetch(EP.correctiveActions.complete(actionId), { method: 'POST' })

    updateTag(CACHE_TAGS.evacuationCorrectiveActions(evacuationId))
    updateTag(CACHE_TAGS.evacuationById(evacuationId))

    return { success: true }
  } catch (error) {
    console.error('[evacuationActions] completeCorrectiveActionAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}
