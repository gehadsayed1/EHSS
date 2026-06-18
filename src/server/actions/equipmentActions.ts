'use server'

/**
 * Equipment Module — Server Actions (Mutation Boundary)
 *
 * RULES (enforced by architecture):
 *   ✔ 'use server' directive on every action
 *   ✔ serverFetch for all API calls (never axiosInstance)
 *   ✔ updateTag(CACHE_TAGS.*) after every mutation — NO inline strings
 *   ✔ Returns { success: true, data } | { success: false, error: string }
 *   ✔ Client components call these actions — they NEVER call axios for mutations
 *
 * API contract (from interfacesAndEndpointspath.md):
 *   Equipment Types:
 *     POST   /types              → create
 *     PUT    /types/{id}         → full update
 *     DELETE /types/{id}         → delete
 *     PATCH  /types/{id}/toggle  → toggle isActive ONLY
 *
 *   Equipment (Assets):
 *     POST   /                   → create
 *     PUT    /{id}               → full update (NO PATCH)
 *     DELETE /{id}               → delete
 *
 *   Checklists:
 *     POST   /checklists         → create
 *     PUT    /checklists/{id}    → full update
 *     DELETE /checklists/{id}    → delete
 *
 *   Inspections:
 *     POST   /inspections        → create only (no update)
 *
 *   PPMs:
 *     POST   /ppms               → create
 *     POST   /ppms/{id}/complete → complete action
 *
 *   Calibrations:
 *     POST   /calibrations       → create only (no update)
 *
 *   Attachments:
 *     POST   /{equipmentId}/attachments → multipart upload
 *     DELETE /attachments/{id}          → hard delete
 *
 * Invalidation map:
 *   createEquipmentAction       → equipment, equipmentStatistics
 *   updateEquipmentAction       → equipment, equipmentById(id), equipmentStatistics
 *   deleteEquipmentAction       → equipment, equipmentStatistics
 *   createEquipmentTypeAction   → equipmentTypes
 *   updateEquipmentTypeAction   → equipmentTypes, equipmentTypeById(id)
 *   deleteEquipmentTypeAction   → equipmentTypes
 *   toggleEquipmentTypeAction   → equipmentTypes, equipmentTypeById(id)
 *   createChecklistAction       → equipmentChecklists
 *   updateChecklistAction       → equipmentChecklists, equipmentChecklistById(id)
 *   deleteChecklistAction       → equipmentChecklists
 *   createInspectionAction      → equipmentInspections, equipmentInspectionsByEquipment(equipmentId), equipmentById(equipmentId), equipmentStatistics
 *   createPPMAction             → equipmentPPMs, equipmentPPMsByEquipment(equipmentId), equipmentById(equipmentId)
 *   completePPMAction           → equipmentPPMs, equipmentPPMsByEquipment(equipmentId), equipmentById(equipmentId), equipmentStatistics
 *   createCalibrationAction     → equipmentCalibrations, equipmentCalibrationsByEquipment(equipmentId), equipmentById(equipmentId), equipmentStatistics
 *   uploadAttachmentAction      → equipmentAttachments(equipmentId)
 *   deleteAttachmentAction      → equipmentAttachments(equipmentId)
 */

import { updateTag } from 'next/cache'

import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { authOptions } from '@/libs/auth'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import { requirePermission } from '@/features/permissions/utils/requirePermission'
import type {
  EquipmentDTO,
  EquipmentTypeDTO,
  ChecklistDTO,
  InspectionDTO,
  PPMDTO,
  CalibrationDTO,
  AttachmentDTO,
  CreateEquipmentPayload,
  UpdateEquipmentPayload,
  CreateEquipmentTypePayload,
  UpdateEquipmentTypePayload,
  CreateChecklistPayload,
  UpdateChecklistPayload,
  CreateInspectionPayload,
  CreatePPMPayload,
  CompletePPMPayload,
  CreateCalibrationPayload
} from '@/types/equipment'

const EP = ENDPOINT_PATHS.equipment

// ─── Equipment (Asset) Actions ────────────────────────────────────────────────

export async function createEquipmentAction(payload: CreateEquipmentPayload) {
  try {
    await requirePermission('Equipment.Create')

    const result = await serverFetch<EquipmentDTO>(EP.assets.create, {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.equipment)
    updateTag(CACHE_TAGS.equipmentStatistics)
    
return { success: true, data: result }
  } catch (error) {
    console.error('[equipmentActions] createEquipmentAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

/**
 * Update equipment — PUT only (NO PATCH for equipment assets).
 */
export async function updateEquipmentAction(id: string, payload: UpdateEquipmentPayload) {
  try {
    await requirePermission('Equipment.Edit')

    const result = await serverFetch<EquipmentDTO>(EP.assets.update(id), {
      method: 'PUT',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.equipment)
    updateTag(CACHE_TAGS.equipmentById(id))
    updateTag(CACHE_TAGS.equipmentStatistics)
    
return { success: true, data: result }
  } catch (error) {
    console.error('[equipmentActions] updateEquipmentAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function deleteEquipmentAction(id: string) {
  try {
    await requirePermission('Equipment.Delete')
    await serverFetch<void>(EP.assets.delete(id), { method: 'DELETE' })
    updateTag(CACHE_TAGS.equipment)
    updateTag(CACHE_TAGS.equipmentStatistics)
    
return { success: true }
  } catch (error) {
    console.error('[equipmentActions] deleteEquipmentAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

// ─── Equipment Type Actions ───────────────────────────────────────────────────

export async function createEquipmentTypeAction(payload: CreateEquipmentTypePayload) {
  try {
    await requirePermission('Equipment.Types.Manage')

    const result = await serverFetch<EquipmentTypeDTO>(EP.types.create, {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.equipmentTypes)
    
return { success: true, data: result }
  } catch (error) {
    console.error('[equipmentActions] createEquipmentTypeAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

/**
 * Update equipment type — PUT for full update.
 * PATCH is reserved for toggle only (see toggleEquipmentTypeAction).
 */
export async function updateEquipmentTypeAction(id: string, payload: UpdateEquipmentTypePayload) {
  try {
    await requirePermission('Equipment.Types.Manage')

    const result = await serverFetch<EquipmentTypeDTO>(EP.types.update(id), {
      method: 'PUT',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.equipmentTypes)
    updateTag(CACHE_TAGS.equipmentTypeById(id))
    
return { success: true, data: result }
  } catch (error) {
    console.error('[equipmentActions] updateEquipmentTypeAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function deleteEquipmentTypeAction(id: string) {
  try {
    await requirePermission('Equipment.Types.Manage')
    await serverFetch<void>(EP.types.delete(id), { method: 'DELETE' })
    updateTag(CACHE_TAGS.equipmentTypes)
    
return { success: true }
  } catch (error) {
    console.error('[equipmentActions] deleteEquipmentTypeAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

/**
 * Toggle equipment type active state.
 * PATCH /types/{id}/toggle?isActive={boolean} — ONLY valid PATCH in this module.
 */
export async function toggleEquipmentTypeAction(id: string, isActive: boolean) {
  try {
    await requirePermission('Equipment.Types.Manage')

    const result = await serverFetch<EquipmentTypeDTO>(EP.types.toggle(id, isActive), {
      method: 'PATCH'
    })

    updateTag(CACHE_TAGS.equipmentTypes)
    updateTag(CACHE_TAGS.equipmentTypeById(id))
    
return { success: true, data: result }
  } catch (error) {
    console.error('[equipmentActions] toggleEquipmentTypeAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

// ─── Checklist Actions ────────────────────────────────────────────────────────

export async function createChecklistAction(payload: CreateChecklistPayload) {
  try {
    await requirePermission('Equipment.Create')

    const result = await serverFetch<ChecklistDTO>(EP.checklists.create, {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.equipmentChecklists)
    
return { success: true, data: result }
  } catch (error) {
    console.error('[equipmentActions] createChecklistAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function updateChecklistAction(id: string, payload: UpdateChecklistPayload) {
  try {
    await requirePermission('Equipment.Edit')

    const result = await serverFetch<ChecklistDTO>(EP.checklists.update(id), {
      method: 'PUT',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.equipmentChecklists)
    updateTag(CACHE_TAGS.equipmentChecklistById(id))
    
return { success: true, data: result }
  } catch (error) {
    console.error('[equipmentActions] updateChecklistAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function deleteChecklistAction(id: string) {
  try {
    await requirePermission('Equipment.Delete')
    await serverFetch<void>(EP.checklists.delete(id), { method: 'DELETE' })
    updateTag(CACHE_TAGS.equipmentChecklists)
    
return { success: true }
  } catch (error) {
    console.error('[equipmentActions] deleteChecklistAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

// ─── Inspection Actions ───────────────────────────────────────────────────────

/**
 * Create inspection — create + read only (no update endpoint).
 */
export async function createInspectionAction(payload: CreateInspectionPayload) {
  try {
    await requirePermission('Equipment.Inspect')

    const result = await serverFetch<InspectionDTO>(EP.inspections.create, {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.equipmentInspections)
    updateTag(CACHE_TAGS.equipmentInspectionsByEquipment(payload.equipmentId))
    updateTag(CACHE_TAGS.equipmentById(payload.equipmentId))
    updateTag(CACHE_TAGS.equipmentStatistics)
    
return { success: true, data: result }
  } catch (error) {
    console.error('[equipmentActions] createInspectionAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

// ─── PPM Actions ──────────────────────────────────────────────────────────────

export async function createPPMAction(payload: CreatePPMPayload) {
  try {
    await requirePermission('Equipment.Ppm.Manage')

    const result = await serverFetch<PPMDTO>(EP.ppms.create, {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.equipmentPPMs)
    updateTag(CACHE_TAGS.equipmentPPMsByEquipment(payload.equipmentId))
    updateTag(CACHE_TAGS.equipmentById(payload.equipmentId))
    
return { success: true, data: result }
  } catch (error) {
    console.error('[equipmentActions] createPPMAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

/**
 * Complete a PPM — uses dedicated /ppms/{id}/complete endpoint.
 */
export async function completePPMAction(id: string, equipmentId: string, payload: CompletePPMPayload) {
  try {
    await requirePermission('Equipment.Ppm.Manage')

    const result = await serverFetch<PPMDTO>(EP.ppms.complete(id), {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.equipmentPPMs)
    updateTag(CACHE_TAGS.equipmentPPMsByEquipment(equipmentId))
    updateTag(CACHE_TAGS.equipmentById(equipmentId))
    updateTag(CACHE_TAGS.equipmentStatistics)
    
return { success: true, data: result }
  } catch (error) {
    console.error('[equipmentActions] completePPMAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

// ─── Calibration Actions ──────────────────────────────────────────────────────

/**
 * Create calibration — create + read only (no update endpoint).
 */
export async function createCalibrationAction(payload: CreateCalibrationPayload) {
  try {
    await requirePermission('Equipment.Calibration.Manage')

    const result = await serverFetch<CalibrationDTO>(EP.calibrations.create, {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.equipmentCalibrations)
    updateTag(CACHE_TAGS.equipmentCalibrationsByEquipment(payload.equipmentId))
    updateTag(CACHE_TAGS.equipmentById(payload.equipmentId))
    updateTag(CACHE_TAGS.equipmentStatistics)
    
return { success: true, data: result }
  } catch (error) {
    console.error('[equipmentActions] createCalibrationAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

// ─── Attachment Actions ───────────────────────────────────────────────────────

/**
 * Upload attachment — multipart/form-data.
 * NOTE: This action receives a FormData object, not JSON.
 */
export async function uploadAttachmentAction(equipmentId: string, formData: FormData) {
  try {
    await requirePermission('Equipment.View')
    const { getServerSession } = await import('next-auth')
    const session = await getServerSession(authOptions)
    const API_BASE = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL
    const url = `${API_BASE}${ENDPOINT_PATHS.equipment.attachments.upload(equipmentId)}`

    const headers: Record<string, string> = {}

    if (session?.accessToken) {
      headers['Authorization'] = `Bearer ${session.accessToken}`
    }

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: formData
    })

    if (!response.ok) {
      const errorBody = await response.text().catch(() => 'Unknown error')

      throw new Error(`Upload failed: ${response.status} ${response.statusText} - ${errorBody}`)
    }

    const result = (await response.json()) as AttachmentDTO

    updateTag(CACHE_TAGS.equipmentAttachments(equipmentId))
    
return { success: true, data: result }
  } catch (error) {
    console.error('[equipmentActions] uploadAttachmentAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

/**
 * Delete attachment — hard delete (no soft state).
 */
export async function deleteAttachmentAction(attachmentId: string, equipmentId: string) {
  try {
    await requirePermission('Equipment.Edit')
    await serverFetch<void>(EP.attachments.delete(attachmentId), { method: 'DELETE' })
    updateTag(CACHE_TAGS.equipmentAttachments(equipmentId))
    
return { success: true }
  } catch (error) {
    console.error('[equipmentActions] deleteAttachmentAction failed:', error)
    
return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}
