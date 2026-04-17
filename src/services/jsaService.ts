import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import { mapJSAResponseToDomain, computeJSARiskSummary } from '@/services/jsaMapper'
import type { JSAAggregate, JSARiskSummary } from '@/types/jsa/index'

// ---------------------------------------------------------------------------
// Wire types — match the real API contract exactly
// DO NOT change field names here without a corresponding backend change.
// ---------------------------------------------------------------------------

/** A control measure nested inside a hazard on a JSA step */
export interface JSAControlWire {
  id: string
  controlType: number
  controlTypeName: string
  description: string
  descriptionAr: string
  requiredPPE: string[]
}

/** A hazard object nested inside a JSA step */
export interface JSAHazardWire {
  id: string
  hazardType: string
  hazardTypeAr: string
  description: string
  descriptionAr: string
  controls: JSAControlWire[]
}

/** A step as returned by the API */
export interface JSAStepResponse {
  id: string
  stepNumber: number
  description: string
  descriptionAr: string
  hazards: JSAHazardWire[]
}

/** Full JSA response from GET /Risk/jsas/:id and list items */
export interface JSAResponse {
  id: string
  jsaNumber: string
  taskName: string
  taskNameAr: string
  locationId: string | null
  locationName: string | null
  departmentId: string | null
  departmentName: string | null
  status: number
  statusName: string
  statusColor: string
  approvedById: string | null
  approvedByName: string | null
  approvedAt: string | null
  approverSignature: string | null
  signature: string | null
  expiryDate: string | null
  steps: JSAStepResponse[]
  createdById: string
  createdByName: string
  createdAt: string
  updatedAt: string | null
}

// ---------------------------------------------------------------------------
// Create / Update payloads
// Hazards and controls are fully embedded (user-entered), NOT linked to master data.
// ---------------------------------------------------------------------------

export interface JSAControlInput {
  /** Existing control id — only present when editing an existing record */
  id?: string
  controlType: number
  description: string
  descriptionAr?: string
  requiredPPE?: string[]
}

export interface JSAHazardInput {
  /** Existing hazard id — only present when editing an existing record */
  id?: string
  hazardType?: string
  hazardTypeAr?: string
  description: string
  descriptionAr?: string
  controls?: JSAControlInput[]
}

export interface JSAStepInput {
  /** Existing step id — only present when editing an existing record */
  id?: string
  stepNumber: number
  description: string
  descriptionAr?: string
  hazards?: JSAHazardInput[]
}

export interface JSACreateData {
  taskName: string
  taskNameAr?: string
  locationId?: string | null
  departmentId?: string | null
  expiryDate?: string | null
  steps: JSAStepInput[]
}

export interface JSAUpdateData extends JSACreateData {
  id: string
  // Read-only fields the PUT endpoint requires back in the body
  jsaNumber?: string
  status?: number
  statusName?: string
  statusColor?: string
  approvedById?: string | null
  approvedByName?: string | null
  approvedAt?: string | null
  locationName?: string | null
  departmentName?: string | null
  createdById?: string
  createdByName?: string
  createdAt?: string
  updatedAt?: string | null
}

// ---------------------------------------------------------------------------
// Paged list
// ---------------------------------------------------------------------------

export interface JSAPagedParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  status?: string
  departmentId?: string
}

export interface JSAPagedResponse {
  items: JSAResponse[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

// ---------------------------------------------------------------------------
// Approve payload — POST /api/Risk/jsas/{id}/approve
// ---------------------------------------------------------------------------

export interface JSAApprovePayload {
  jsaTaskId: string
  expiryDate?: string | null
  signature: string
}

// ---------------------------------------------------------------------------
// HTTP functions — unchanged API contract
// ---------------------------------------------------------------------------

export const getJSAPaged = async (params: JSAPagedParams = {}): Promise<JSAPagedResponse> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.Risk.jsaPaged, { params })
  return response.data
}

export const getJSAById = async (id: string): Promise<JSAResponse> => {
  const response = await axiosInstance.get(`${ENDPOINT_PATHS.Risk.jsa}/${id}`)
  return response.data
}

export const createJSA = async (payload: JSACreateData): Promise<JSAResponse> => {
  const response = await axiosInstance.post(ENDPOINT_PATHS.Risk.jsa, payload)
  return response.data
}

export const updateJSA = async (id: string, payload: JSAUpdateData): Promise<JSAResponse> => {
  // PUT expects the full JSA object — merge the update payload with the
  // read-only fields the backend requires back in the body.
  const response = await axiosInstance.put(`${ENDPOINT_PATHS.Risk.jsa}/${id}`, payload)
  return response.data
}

export const deleteJSA = async (id: string): Promise<void> => {
  await axiosInstance.delete(`${ENDPOINT_PATHS.Risk.jsa}/${id}`)
}

export const approveJSA = async (id: string, payload: JSAApprovePayload): Promise<JSAResponse> => {
  const response = await axiosInstance.post(`${ENDPOINT_PATHS.Risk.jsa}/${id}/approve`, payload)
  return response.data
}

export const expireJSA = async (id: string): Promise<void> => {
  await axiosInstance.delete(`${ENDPOINT_PATHS.Risk.jsa}/${id}`)
}

// ---------------------------------------------------------------------------
// Domain-model convenience wrappers (non-breaking additions)
// ---------------------------------------------------------------------------

export const getJSADomain = async (id: string): Promise<JSAAggregate> => {
  const wire = await getJSAById(id)
  return mapJSAResponseToDomain(wire)
}

export const getJSARiskSummary = async (id: string): Promise<JSARiskSummary> => {
  const domain = await getJSADomain(id)
  return computeJSARiskSummary(domain)
}

// ---------------------------------------------------------------------------
// Hazard Registry — GET /Risk/hazards
// ---------------------------------------------------------------------------

export interface HazardListItem {
  id: string
  hazardNumber?: string
  hazardType: string
  hazardTypeAr: string
  description: string
  descriptionAr: string
  statusName?: string
  statusColor?: string
  riskRegisterId?: string | null
}

export const getHazardsList = async (): Promise<HazardListItem[]> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.Risk.hazards)
  return response.data?.items ?? response.data ?? []
}

// ---------------------------------------------------------------------------
// Risk linkage — POST /Risk/hazards/{hazardId}/link/{riskId}
// ---------------------------------------------------------------------------

export const linkHazardToRisk = async (hazardId: string, riskId: string): Promise<void> => {
  await axiosInstance.post(`${ENDPOINT_PATHS.Risk.hazards}/${hazardId}/link/${riskId}`)
}
