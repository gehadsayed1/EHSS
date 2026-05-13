/**
 * nioshService.ts
 *
 * Client-side NIOSH Lifting Analysis service.
 * Uses axiosInstance for all client-side API calls.
 *
 * READ functions only — mutations go through Server Actions.
 *
 * DTO split:
 *   NioshListItemDTO  — lean shape for list/table rendering
 *   NioshAnalysisDTO  — full detail shape for result display
 *
 * ⚠️  All DTO field names are taken directly from the real API responses.
 *     Do NOT rename them to match UI conventions — map at the display layer.
 */

import axiosInstance from '@/libs/axios'

// ─── Enums ────────────────────────────────────────────────────────────────────

/** Backend lRiskStatus values returned by calculate / analyses endpoints */
export enum NioshRiskStatus {
  Acceptable = 1,
  ModerateRisk = 2,
  HighRisk = 3
}

export enum NioshUnitSystem {
  Metric = 0,
  Imperial = 1
}

export enum NioshCoupling {
  Good = 1,
  Fair = 2,
  Poor = 3
}

// ─── DTOs ─────────────────────────────────────────────────────────────────────

/**
 * Lean DTO for list/table rendering.
 * Field names match the GET /Niosh/analyses response exactly.
 *
 * Confirmed from live API response:
 *   - analystName (not analystUserName)
 *   - rwL_Kg (not rwl) — Recommended Weight Limit in kg
 *   - li — Lifting Index
 *   - lRiskStatus — 1=Acceptable, 2=ModerateRisk, 3=HighRisk
 *   - riskStatusName — may be null; derive label from lRiskStatus instead
 *   - employeeId present but no employeeName in list response
 *   - departmentName / departmentNameAr present
 */
export interface NioshListItemDTO {
  id: number | string
  taskName: string
  locationName?: string | null
  notes?: string | null
  /** Analyst user ID */
  analystUserId?: string | null
  /** Analyst display name — API field: "analystName" */
  analystName?: string | null
  /** Department ID — may be null */
  departmentId?: string | null
  departmentName?: string | null
  departmentNameAr?: string | null
  /** Employee ID — no employeeName in list response */
  employeeId?: string | null
  /** lRiskStatus from backend: 1=Acceptable, 2=ModerateRisk, 3=HighRisk */
  lRiskStatus?: number | null
  /** May be null — derive label from lRiskStatus */
  riskStatusName?: string | null
  riskStatusNameAr?: string | null
  /** li = Lifting Index */
  li?: number | null
  /** rwL_Kg = Recommended Weight Limit in kg — API field name */
  rwL_Kg?: number | null
  analysisDate?: string | null
  createdAt: string
  updatedAt?: string | null
  isDeleted?: boolean
}

/**
 * Full detail DTO — used for result display and edit forms.
 * Field names match the GET /Niosh/analysis/{id} response exactly.
 */
export interface NioshAnalysisDTO {
  id: string
  taskName: string
  taskDescription?: string | null
  locationName?: string | null
  notes?: string | null
  analystUserId?: string | null
  analystUserName?: string | null
  departmentId?: string | null
  departmentName?: string | null
  employeeId?: string | null
  employeeName?: string | null
  unitSystem: number
  h: number
  v: number
  d: number
  a: number
  f: number
  duration: number
  coupling: number
  loadWeight: number
  li?: number | null
  rwl?: number | null
  lRiskStatus?: number | null
  riskStatusName?: string | null
  riskStatusNameAr?: string | null
  createdAt: string
  updatedAt?: string | null
  createdByName?: string | null
}

/**
 * Paginated list response shape.
 * API returns: totalCount, pageNumber, pageSize, items
 */
export interface NioshListResponse {
  items: NioshListItemDTO[]
  totalCount: number
  /** API field: pageNumber (not page) */
  pageNumber: number
  pageSize: number
}

/**
 * Query params for the paginated list endpoint.
 * API uses pageNumber/pageSize (not Page/PageSize).
 */
export interface NioshParams {
  pageNumber?: number
  pageSize?: number
  SearchTerm?: string
  riskLevel?: number
  departmentId?: string
  SortBy?: string
  SortOrder?: 'asc' | 'desc'
}

/**
 * Payload for POST /Niosh/calculate and POST /Niosh/calculate-and-save.
 * Field names match NioshCalculateRequestDto from Swagger exactly.
 * coupling: 1=Good, 2=Fair, 3=Poor
 */
export interface NioshCalculatePayload {
  taskName: string | null
  taskDescription?: string | null
  locationName?: string | null
  notes?: string | null
  analystUserId?: string | null
  departmentId?: string | null
  employeeId?: string | null
  unitSystem: number
  h: number
  v: number
  d: number
  a: number
  f: number
  duration: number
  coupling: 1 | 2 | 3
  loadWeight: number
}

/**
 * Real response shape from POST /Niosh/calculate.
 * Field names taken directly from the Swagger response body.
 */
export interface NioshCalculateResult {
  /** Horizontal multiplier */
  hm?: number | null
  /** Vertical multiplier */
  vm?: number | null
  /** Distance multiplier */
  dm?: number | null
  /** Asymmetry multiplier */
  am?: number | null
  /** Frequency multiplier */
  fm?: number | null
  /** Coupling multiplier */
  cm?: number | null
  /** Recommended Weight Limit */
  rwl?: number | null
  /** Lifting Index */
  li?: number | null
  /** Risk status enum: 1=Acceptable, 2=ModerateRisk, 3=HighRisk */
  lRiskStatus?: number | null
  riskStatusName?: string | null
  riskStatusNameAr?: string | null
  riskMessage?: string | null
  riskMessageAr?: string | null
  warnings?: string[] | null
  warningsAr?: string[] | null
  /** Populated only when calculate-and-save is used */
  savedAnalysisId?: string | null
}

// ─── Service functions ────────────────────────────────────────────────────────

/**
 * Fetch a paginated, filtered list of NIOSH analyses.
 * Used by the client container for subsequent filter/page changes.
 */
export const getNioshAnalyses = async (params: NioshParams = {}): Promise<NioshListResponse> => {
  try {
    const response = await axiosInstance.get('/Niosh/analyses', { params })
    return response.data
  } catch (error) {
    console.error('[getNioshAnalyses] Error:', error)
    throw error
  }
}

/**
 * Fetch a single NIOSH analysis by ID — full detail payload.
 */
export const getNioshById = async (id: string): Promise<NioshAnalysisDTO> => {
  try {
    const response = await axiosInstance.get(`/Niosh/analysis/${id}`)
    return response.data
  } catch (error) {
    console.error('[getNioshById] Error:', error)
    throw error
  }
}
