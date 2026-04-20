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
  /**
   * Parent risk status fields — included by backend in paged list responses.
   * Used by the monitoring view to show risk lifecycle status without N+1 calls.
   * If absent, the status column shows '—' until the backend includes them.
   */
  riskStatus?: number
  riskStatusName?: string
  riskStatusColor?: string
  riskClosedAt?: string | null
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

// ─── Mutation functions removed ───────────────────────────────────────────────
// createReview, deleteReview, closeRiskReview, closeRisk, reopenRisk have been
// replaced by Server Actions in src/server/actions/reviewActions.ts.
