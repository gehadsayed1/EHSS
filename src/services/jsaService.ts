import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import { mapJSAResponseToDomain, computeJSARiskSummary } from '@/services/jsaMapper'
import type { JSAAggregate, JSARiskSummary } from '@/types/jsa/index'

export interface JSAStepData {
  sequence: number
  description: string
  hazards: string
  controls: string
  likelihoodLevel: number
  severityLevel: number
}

export interface JSACreateData {
  title: string
  titleAr: string
  description: string
  descriptionAr: string
  activity: string
  activityAr: string
  location: string
  departmentId: string
  expiryDate?: string
  steps: JSAStepData[]
}

export interface JSAUpdateData extends JSACreateData {
  id: string
}

export interface JSAStepResponse extends JSAStepData {
  id: string
  jsaId: string
  riskScore: number
  riskLevel: number
}

export interface JSAResponse {
  id: string
  title: string
  titleAr: string
  description: string
  descriptionAr: string
  activity: string
  activityAr: string
  location: string
  departmentId: string
  departmentName: string
  status: number
  statusName: string
  approvedByName?: string
  approvedAt?: string
  expiryDate?: string
  createdByName: string
  createdAt: string
  updatedAt?: string
  steps: JSAStepResponse[]
}

export interface JSAPagedParams {
  Page?: number
  PageSize?: number
  status?: number
  departmentId?: string
  SearchTerm?: string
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

export interface JSAApprovePayload {
  signature: string
  expiryDate?: string
}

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

export const expireJSA = async (id: string): Promise<JSAResponse> => {
  const response = await axiosInstance.post(`${ENDPOINT_PATHS.Risk.jsa}/${id}/expire`, {})
  return response.data
}

// ---------------------------------------------------------------------------
// Domain-model convenience wrappers
// These do NOT change the API contract — they map wire responses to the
// internal domain model for consumers that prefer typed domain objects.
// ---------------------------------------------------------------------------

/**
 * Fetches a JSA by id and returns it as a typed domain aggregate.
 * The underlying API call and response structure are unchanged.
 */
export const getJSADomain = async (id: string): Promise<JSAAggregate> => {
  const wire = await getJSAById(id)
  return mapJSAResponseToDomain(wire)
}

/**
 * Fetches a JSA by id and returns its computed risk summary.
 * Computed at runtime — NOT persisted, NOT part of the API response.
 * Prepared for future Risk Scoring Engine integration.
 */
export const getJSARiskSummary = async (id: string): Promise<JSARiskSummary> => {
  const domain = await getJSADomain(id)
  return computeJSARiskSummary(domain)
}
