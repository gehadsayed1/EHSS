/**
 * Equipment Module — Server-Side Queries
 *
 * Server Components and layouts ONLY.
 * DO NOT import this file in 'use client' components.
 *
 * Pattern mirrors environmentalQueries.ts exactly:
 *   fetchEquipmentPaged(params)     → PagedResult<EquipmentDTO>
 *   fetchEquipmentById(id)          → EquipmentDTO
 *   fetchEquipmentTypes()           → EquipmentTypeDTO[]
 *   fetchEquipmentStatistics()      → EquipmentStatisticsDTO
 *   ...etc
 *
 * next.tags wires each fetch into the cache tag system so that
 * updateTag(CACHE_TAGS.equipment / equipmentById) in Server Actions busts
 * the cached SSR response.
 */

import { serverFetch, buildQuery } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import type {
  EquipmentDTO,
  EquipmentTypeDTO,
  ChecklistDTO,
  InspectionDTO,
  PPMDTO,
  CalibrationDTO,
  AttachmentDTO,
  EquipmentStatisticsDTO,
  PagedResult,
  EquipmentPagedParams,
  EquipmentTypesPagedParams,
  ChecklistsPagedParams,
  InspectionsPagedParams,
  PPMsPagedParams,
  CalibrationsPagedParams
} from '@/types/equipment'

const EP = ENDPOINT_PATHS.equipment

// Re-export types consumed by page.tsx files so they don't need a second import
export type {
  EquipmentDTO,
  EquipmentTypeDTO,
  ChecklistDTO,
  InspectionDTO,
  PPMDTO,
  CalibrationDTO,
  AttachmentDTO,
  EquipmentStatisticsDTO,
  PagedResult,
  EquipmentPagedParams,
  EquipmentTypesPagedParams,
  ChecklistsPagedParams,
  InspectionsPagedParams,
  PPMsPagedParams,
  CalibrationsPagedParams
}

// ─── Equipment (Assets) ───────────────────────────────────────────────────────

/**
 * Fetch a paginated, filtered list of equipment assets.
 * Tagged with CACHE_TAGS.equipment — invalidated by create/delete actions.
 */
export async function fetchEquipmentPaged(params: EquipmentPagedParams = {}): Promise<PagedResult<EquipmentDTO>> {
  const query = buildQuery({
    Page: params.Page,
    PageSize: params.PageSize,
    SortBy: params.SortBy,
    SortOrder: params.SortOrder,
    SearchTerm: params.SearchTerm,
    status: params.status,
    typeId: params.typeId
  })

  return serverFetch<PagedResult<EquipmentDTO>>(`${EP.assets.listPaged}${query}`, {
    next: { tags: [CACHE_TAGS.equipment] }
  })
}

/**
 * Fetch a single equipment asset by ID — returns full EquipmentDTO.
 * Tagged with CACHE_TAGS.equipmentById(id) — invalidated by update actions.
 */
export async function fetchEquipmentById(id: string): Promise<EquipmentDTO> {
  return serverFetch<EquipmentDTO>(EP.assets.detail(id), {
    next: { tags: [CACHE_TAGS.equipmentById(id)] }
  })
}

// ─── Equipment Types ──────────────────────────────────────────────────────────

/**
 * Fetch all equipment types — flat list for form dropdowns.
 * Tagged with CACHE_TAGS.equipmentTypes — invalidated by type mutations.
 */
export async function fetchEquipmentTypes(): Promise<EquipmentTypeDTO[]> {
  return serverFetch<EquipmentTypeDTO[]>(EP.types.list, {
    next: { tags: [CACHE_TAGS.equipmentTypes] }
  })
}

/**
 * Fetch paginated equipment types for the admin list.
 * Tagged with CACHE_TAGS.equipmentTypes — invalidated by type mutations.
 */
export async function fetchEquipmentTypesPaged(
  params: EquipmentTypesPagedParams = {}
): Promise<PagedResult<EquipmentTypeDTO>> {
  const query = buildQuery(params as Record<string, string | number | boolean | undefined | null>)
  const raw = await serverFetch<PagedResult<EquipmentTypeDTO> | EquipmentTypeDTO[]>(`${EP.types.listPaged}${query}`, {
    next: { tags: [CACHE_TAGS.equipmentTypes] }
  })
  if (Array.isArray(raw)) {
    return {
      items: raw,
      totalCount: raw.length,
      page: 1,
      pageSize: raw.length || 10,
      totalPages: 1,
      hasPreviousPage: false,
      hasNextPage: false
    }
  }
  return raw
}

/**
 * Fetch a single equipment type by ID.
 * Tagged with CACHE_TAGS.equipmentTypeById(id).
 */
export async function fetchEquipmentTypeById(id: string): Promise<EquipmentTypeDTO> {
  return serverFetch<EquipmentTypeDTO>(EP.types.detail(id), {
    next: { tags: [CACHE_TAGS.equipmentTypeById(id)] }
  })
}

// ─── Checklists ───────────────────────────────────────────────────────────────

/**
 * Fetch all checklists — flat list for form dropdowns.
 * Tagged with CACHE_TAGS.equipmentChecklists.
 */
export async function fetchEquipmentChecklists(): Promise<ChecklistDTO[]> {
  return serverFetch<ChecklistDTO[]>(EP.checklists.list, {
    next: { tags: [CACHE_TAGS.equipmentChecklists] }
  })
}

/**
 * Fetch paginated checklists for the admin list.
 * Tagged with CACHE_TAGS.equipmentChecklists.
 */
export async function fetchEquipmentChecklistsPaged(
  params: ChecklistsPagedParams = {}
): Promise<PagedResult<ChecklistDTO>> {
  const query = buildQuery(params as Record<string, string | number | boolean | undefined | null>)
  const raw = await serverFetch<PagedResult<ChecklistDTO> | ChecklistDTO[]>(`${EP.checklists.listPaged}${query}`, {
    next: { tags: [CACHE_TAGS.equipmentChecklists] }
  })
  if (Array.isArray(raw)) {
    return {
      items: raw,
      totalCount: raw.length,
      page: 1,
      pageSize: raw.length || 10,
      totalPages: 1,
      hasPreviousPage: false,
      hasNextPage: false
    }
  }
  return raw
}

/**
 * Fetch a single checklist by ID.
 * Tagged with CACHE_TAGS.equipmentChecklistById(id).
 */
export async function fetchEquipmentChecklistById(id: string): Promise<ChecklistDTO> {
  return serverFetch<ChecklistDTO>(EP.checklists.detail(id), {
    next: { tags: [CACHE_TAGS.equipmentChecklistById(id)] }
  })
}

// ─── Inspections ──────────────────────────────────────────────────────────────

/**
 * Fetch paginated inspections — global view or scoped by equipmentId.
 * Tagged with CACHE_TAGS.equipmentInspections.
 */
export async function fetchEquipmentInspectionsPaged(
  params: InspectionsPagedParams = {}
): Promise<PagedResult<InspectionDTO>> {
  const query = buildQuery(params as Record<string, string | number | boolean | undefined | null>)
  const raw = await serverFetch<PagedResult<InspectionDTO> | InspectionDTO[]>(`${EP.inspections.listPaged}${query}`, {
    next: { tags: [CACHE_TAGS.equipmentInspections] }
  })
  if (Array.isArray(raw)) {
    return {
      items: raw,
      totalCount: raw.length,
      page: 1,
      pageSize: raw.length || 10,
      totalPages: 1,
      hasPreviousPage: false,
      hasNextPage: false
    }
  }
  return raw
}

/**
 * Fetch inspections scoped to a specific equipment.
 * Tagged with CACHE_TAGS.equipmentInspectionsByEquipment(equipmentId).
 */
export async function fetchEquipmentInspections(equipmentId: string): Promise<InspectionDTO[]> {
  const query = buildQuery({ equipmentId })
  return serverFetch<InspectionDTO[]>(`${EP.inspections.list}${query}`, {
    next: { tags: [CACHE_TAGS.equipmentInspectionsByEquipment(equipmentId)] }
  })
}

// ─── PPMs ─────────────────────────────────────────────────────────────────────

/**
 * Fetch paginated PPMs — global view or scoped by equipmentId.
 * Tagged with CACHE_TAGS.equipmentPPMs.
 */
export async function fetchEquipmentPpmsPaged(params: PPMsPagedParams = {}): Promise<PagedResult<PPMDTO>> {
  const query = buildQuery(params as Record<string, string | number | boolean | undefined | null>)
  const raw = await serverFetch<PagedResult<PPMDTO> | PPMDTO[]>(`${EP.ppms.listPaged}${query}`, {
    next: { tags: [CACHE_TAGS.equipmentPPMs] }
  })
  if (Array.isArray(raw)) {
    return {
      items: raw,
      totalCount: raw.length,
      page: 1,
      pageSize: raw.length || 10,
      totalPages: 1,
      hasPreviousPage: false,
      hasNextPage: false
    }
  }
  return raw
}

/**
 * Fetch PPMs scoped to a specific equipment.
 * Tagged with CACHE_TAGS.equipmentPPMsByEquipment(equipmentId).
 */
export async function fetchEquipmentPpms(equipmentId: string): Promise<PPMDTO[]> {
  const query = buildQuery({ equipmentId })
  return serverFetch<PPMDTO[]>(`${EP.ppms.list}${query}`, {
    next: { tags: [CACHE_TAGS.equipmentPPMsByEquipment(equipmentId)] }
  })
}

// ─── Calibrations ─────────────────────────────────────────────────────────────

/**
 * Fetch paginated calibrations — global view or scoped by equipmentId.
 * Tagged with CACHE_TAGS.equipmentCalibrations.
 */
export async function fetchEquipmentCalibrationsPaged(
  params: CalibrationsPagedParams = {}
): Promise<PagedResult<CalibrationDTO>> {
  const query = buildQuery(params as Record<string, string | number | boolean | undefined | null>)
  const raw = await serverFetch<PagedResult<CalibrationDTO> | CalibrationDTO[]>(
    `${EP.calibrations.listPaged}${query}`,
    { next: { tags: [CACHE_TAGS.equipmentCalibrations] } }
  )
  if (Array.isArray(raw)) {
    return {
      items: raw,
      totalCount: raw.length,
      page: 1,
      pageSize: raw.length || 10,
      totalPages: 1,
      hasPreviousPage: false,
      hasNextPage: false
    }
  }
  return raw
}

/**
 * Fetch calibrations scoped to a specific equipment.
 * Tagged with CACHE_TAGS.equipmentCalibrationsByEquipment(equipmentId).
 */
export async function fetchEquipmentCalibrations(equipmentId: string): Promise<CalibrationDTO[]> {
  const query = buildQuery({ equipmentId })
  return serverFetch<CalibrationDTO[]>(`${EP.calibrations.list}${query}`, {
    next: { tags: [CACHE_TAGS.equipmentCalibrationsByEquipment(equipmentId)] }
  })
}

// ─── Attachments ──────────────────────────────────────────────────────────────

/**
 * Fetch attachments for a specific equipment.
 * Tagged with CACHE_TAGS.equipmentAttachments(equipmentId).
 */
export async function fetchEquipmentAttachments(equipmentId: string): Promise<AttachmentDTO[]> {
  return serverFetch<AttachmentDTO[]>(EP.attachments.list(equipmentId), {
    next: { tags: [CACHE_TAGS.equipmentAttachments(equipmentId)] }
  })
}

// ─── Statistics ───────────────────────────────────────────────────────────────

/**
 * Fetch equipment aggregate statistics.
 * Tagged with CACHE_TAGS.equipmentStatistics.
 * NOTE: Dashboard page uses CSR-only fetch — this is for SSR pre-loading only.
 */
export async function fetchEquipmentStatistics(): Promise<EquipmentStatisticsDTO> {
  return serverFetch<EquipmentStatisticsDTO>(EP.statistics.overview, {
    next: { tags: [CACHE_TAGS.equipmentStatistics] }
  })
}
