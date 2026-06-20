/**
 * nioshService.ts
 *
 * Client-side NIOSH Lifting Analysis service.
 * Uses axiosInstance for all client-side API calls.
 *
 * READ functions only — mutations go through Server Actions.
 *
 * ⚠️  All DTO field names are taken directly from the real API responses.
 *     Do NOT rename them to match UI conventions — map at the display layer.
 *
 * Confirmed from live API response (both list + detail endpoints):
 *   - analystName (not analystUserName)
 *   - rwL_Kg (not rwl) — Recommended Weight Limit in kg
 *   - li — Lifting Index
 *   - lRiskStatus — 1=Acceptable, 2=ModerateRisk, 3=HighRisk
 *   - riskStatusName — may be null; derive label from lRiskStatus instead
 *   - employeeId present but no employeeName
 *   - departmentName / departmentNameAr present
 *   - Both endpoints return the SAME shape (multipliers, input params, converted values)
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
 * Shared shape returned by both GET /Niosh/analyses (list) and GET /Niosh/analysis/{id} (detail).
 * Field names match the real API response exactly.
 */
export interface NioshBaseDTO {
  id: number
  taskName: string
  taskDescription?: string | null
  locationName?: string | null
  notes?: string | null
  analystUserId?: string | null
  analystName?: string | null
  analystNameAr?: string | null
  departmentId?: string | null
  departmentName?: string | null
  departmentNameAr?: string | null
  employeeId?: string | null
  unitSystem: number

  /** Raw input values as entered by user */
  inputH?: number | null
  inputV?: number | null
  inputD?: number | null
  inputA?: number | null
  inputF?: number | null
  inputDuration?: number | null
  inputLoadWeight?: number | null
  coupling: number

  /** Converted values (always in cm/kg/deg) */
  h_cm?: number | null
  v_cm?: number | null
  d_cm?: number | null
  a_deg?: number | null
  f_perMin?: number | null
  durationHours?: number | null
  loadWeightKg?: number | null

  /** Results */
  rwL_Kg?: number | null
  li?: number | null
  lRiskStatus?: number | null
  riskStatusName?: string | null
  riskStatusNameAr?: string | null

  /** Multipliers */
  hm?: number | null
  vm?: number | null
  dm?: number | null
  am?: number | null
  fm?: number | null
  cm?: number | null

  /** Dates */
  analysisDate?: string | null
  createdAt: string
  updatedAt?: string | null
  isDeleted?: boolean
}

export interface NioshListItemDTO extends NioshBaseDTO {}

export interface NioshAnalysisDTO extends NioshBaseDTO {}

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
  riskStatus?: string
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
