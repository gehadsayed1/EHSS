import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

export interface RiskReviewCreateData {
  riskRegisterId: string
  reviewDate: string
  effectivenessResult: number
  effectivenessNotes?: string
  requiresUpdate: boolean
  newActions?: string
  newActionsAr?: string
  nextReviewDate?: string
}

export interface RiskReviewResponse {
  id: string
  reviewNumber: string
  riskRegisterId: string
  riskTitle?: string
  riskNumber?: string
  reviewDate: string
  reviewedById: string
  reviewedByName: string
  effectivenessResult: number
  effectivenessResultName: string
  effectivenessNotes?: string
  requiresUpdate: boolean
  newActions?: string
  newActionsAr?: string
  nextReviewDate?: string
  status: number
  statusName: string
  statusColor?: string
  createdAt: string
  updatedAt?: string
}

export interface CloseRiskPayload {
  riskId: string
  signature: string
}

export interface CloseReviewPayload {
  signature: string
}

export const getReviews = async (riskId: string): Promise<RiskReviewResponse[]> => {
  const response = await axiosInstance.get(`${ENDPOINT_PATHS.Risk.risks}/${riskId}/reviews`)
  return response.data
}

export const getAllReviewsPaged = async (
  params: { Page?: number; PageSize?: number; SearchTerm?: string } = {}
): Promise<{ items: RiskReviewResponse[]; totalCount: number; page: number; pageSize: number; totalPages: number }> => {
  const response = await axiosInstance.get(`${ENDPOINT_PATHS.Risk.reviews}/paged`, { params })
  return response.data
}

export const createReview = async (payload: RiskReviewCreateData): Promise<RiskReviewResponse> => {
  const response = await axiosInstance.post(ENDPOINT_PATHS.Risk.reviews, payload)
  return response.data
}

export const deleteReview = async (id: string): Promise<void> => {
  await axiosInstance.delete(`${ENDPOINT_PATHS.Risk.reviews}/${id}`)
}

/** Close an individual review: PUT /Risk/reviews/{id}/close */
export const closeRiskReview = async (reviewId: string, payload: CloseReviewPayload): Promise<RiskReviewResponse> => {
  console.log('[closeRiskReview] trying:', `${ENDPOINT_PATHS.Risk.reviews}/${reviewId}/close`)
  const response = await axiosInstance.put(`${ENDPOINT_PATHS.Risk.reviews}/${reviewId}/close`, payload)
  return response.data
}

/** Close the risk record itself: POST /Risk/{riskId}/close */
export const closeRisk = async (riskRegisterId: string, payload: CloseRiskPayload): Promise<any> => {
  const response = await axiosInstance.post(`/Risk/${riskRegisterId}/close`, payload)
  return response.data
}

/** Reopen a closed risk by sending the full risk payload with status reset to 0 */
export const reopenRisk = async (risk: import('@/services/riskService').RiskDataType): Promise<any> => {
  const response = await axiosInstance.put(`/Risk/${risk.id}`, {
    ...risk,
    status: 0,
    closedAt: null,
    safetyManagerSignature: null,
    // arrays are not part of the update payload
    assessments: undefined,
    controlMeasures: undefined,
    reviews: undefined
  })
  return response.data
}
