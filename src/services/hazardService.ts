/**
 * hazardService.ts
 *
 * UI abstraction over the existing Hazard backend.
 * Endpoint: GET/POST/PUT/DELETE /Risk/hazards
 */

import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

// ─── Embedded control inside a hazard ────────────────────────────────────────

export interface HazardControl {
  id?: string
  controlType: number
  controlTypeName?: string
  description: string
  descriptionAr: string
  requiredPPE: string[]
}

// ─── Hazard list item — matches actual GET /Risk/hazards response ─────────────

export interface HazardListItem {
  id: string
  hazardNumber?: string
  hazardType: string
  hazardTypeAr: string
  locationId: string | null
  locationName: string | null
  taskOrProcess: string
  taskOrProcessAr: string
  description: string
  descriptionAr: string
  potentialConsequence: string
  potentialConsequenceAr: string
  reportedById: string
  reportedByName: string
  reportedAt: string
  status: number
  statusName: string
  statusColor?: string
  attachments: any[]
  source?: string
  sourceId?: string
  riskRegisterId?: string | null
  /** Resolved from Risk Register — populated client-side after list fetch */
  riskTitle?: string | null
  riskTitleAr?: string | null
  riskNumber?: string | null
  /** Embedded controls — present in GET /Risk/hazards/{id} */
  controls?: HazardControl[]
  createdAt: string
  updatedAt?: string | null
}

// ─── Paged params — status is integer, source is string ──────────────────────

export interface HazardPagedParams {
  status?: number | '' // API accepts integer: 0=Open, 1=InProgress, 2=Monitored, 3=Closed
  source?: string // 'Incident' | 'Observation' | 'Inspection'
  SearchTerm?: string
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: 'asc' | 'desc'
}

export interface HazardPagedResponse {
  items: HazardListItem[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

// ─── Create / Update payload ──────────────────────────────────────────────────

export interface HazardCreatePayload {
  hazardType: string
  hazardTypeAr?: string
  description: string
  descriptionAr?: string
  taskOrProcess?: string
  taskOrProcessAr?: string
  potentialConsequence?: string
  potentialConsequenceAr?: string
  locationId?: string | null
  reportedById?: string
  source?: string
  sourceId?: string
  riskRegisterId?: string | null
  status?: number
}

export interface HazardUpdatePayload extends HazardCreatePayload {
  id: string
}

// ─── HTTP functions ───────────────────────────────────────────────────────────

/**
 * GET /Risk/hazards
 * - status filter: API accepts integer (0=Open, 1=InProgress, 2=Monitored, 3=Closed)
 * - source filter: API accepts string ('Incident', 'Observation', 'Inspection')
 * - Search and pagination: client-side (API returns flat array, no paged envelope)
 */
export const getHazardsPaged = async (params: HazardPagedParams = {}): Promise<HazardPagedResponse> => {
  // Build query string manually — axios drops 0 as falsy even with String() conversion
  const qs = new URLSearchParams()
  if (params.status !== undefined && params.status !== '') {
    qs.set('status', String(params.status))
  }
  if (params.source) {
    qs.set('source', params.source)
  }

  const query = qs.toString()
  const url = query ? `${ENDPOINT_PATHS.Risk.hazards}?${query}` : ENDPOINT_PATHS.Risk.hazards

  const response = await axiosInstance.get(url)
  const data = response.data
  let allItems: HazardListItem[] = Array.isArray(data) ? data : (data?.items ?? [])

  // Client-side search
  if (params.SearchTerm) {
    const q = params.SearchTerm.toLowerCase()
    allItems = allItems.filter(
      h =>
        h.hazardType?.toLowerCase().includes(q) ||
        h.hazardTypeAr?.toLowerCase().includes(q) ||
        h.description?.toLowerCase().includes(q) ||
        h.hazardNumber?.toLowerCase().includes(q) ||
        h.taskOrProcess?.toLowerCase().includes(q) ||
        h.potentialConsequence?.toLowerCase().includes(q)
    )
  }

  // Client-side pagination
  const page = params.Page ?? 1
  const pageSize = params.PageSize ?? 10
  const totalCount = allItems.length
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))
  const start = (page - 1) * pageSize
  const items = allItems.slice(start, start + pageSize)

  return {
    items,
    totalCount,
    page,
    pageSize,
    totalPages,
    hasPreviousPage: page > 1,
    hasNextPage: page < totalPages
  }
}

/**
 * GET /Risk/hazards/{id} — full hazard record for detail view
 */
export const getHazardById = async (id: string): Promise<HazardListItem> => {
  const response = await axiosInstance.get(`${ENDPOINT_PATHS.Risk.hazards}/${id}`)
  return response.data
}

/**
 * POST /Risk/hazards
 */
export const createHazard = async (payload: HazardCreatePayload): Promise<HazardListItem> => {
  const response = await axiosInstance.post(ENDPOINT_PATHS.Risk.hazards, payload)
  return response.data
}

/**
 * PUT /Risk/hazards/{id}
 */
export const updateHazard = async (id: string, payload: HazardUpdatePayload): Promise<HazardListItem> => {
  const response = await axiosInstance.put(`${ENDPOINT_PATHS.Risk.hazards}/${id}`, payload)
  return response.data
}

/**
 * DELETE /Risk/hazards/{id}
 */
export const deleteHazard = async (id: string): Promise<void> => {
  await axiosInstance.delete(`${ENDPOINT_PATHS.Risk.hazards}/${id}`)
}

/**
 * POST /Risk/hazards/{hazardId}/link/{riskId}
 */
export const linkHazardToRisk = async (hazardId: string, riskId: string): Promise<void> => {
  await axiosInstance.post(`${ENDPOINT_PATHS.Risk.hazards}/${hazardId}/link/${riskId}`)
}
