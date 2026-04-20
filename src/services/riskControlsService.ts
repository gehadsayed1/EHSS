/**
 * riskControlsService.ts — READ ONLY
 *
 * This file is now READ-ONLY for the Controls domain.
 * All mutation operations (create, update, delete, verify) have been
 * replaced by Server Actions in src/server/actions/controlActions.ts.
 *
 * KEEP:
 *   - getRiskControls()  — used by ControlsSection and AssessmentForm
 *   - Type definitions   — imported by controlActions.ts and components
 *
 * DO NOT add mutation functions here.
 */

import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

// ─── Types ────────────────────────────────────────────────────────────────────
// These are still imported by controlActions.ts and several components.

export interface RiskControlData {
  riskRegisterId: string
  controlType: number
  description: string
  descriptionAr: string
  responsibleUserId: string
  responsibleDepartmentId: string
  startDate?: string
  dueDate?: string
  verificationMethod?: string
  verificationMethodAr?: string
}

export interface UpdateRiskControlData {
  id: string
  description: string
  descriptionAr: string
  responsibleUserId: string
  responsibleDepartmentId: string
  dueDate?: string
  verificationMethod?: string
  verificationMethodAr?: string
}

export interface RiskControlResponse {
  id: string
  riskRegisterId: string
  controlType: number
  description: string
  descriptionAr: string
  responsibleUserId: string
  responsibleUserName: string
  responsibleDepartmentId: string
  responsibleDepartmentName: string
  startDate: string
  dueDate: string
  verificationMethod?: string
  verificationMethodAr?: string
  createdAt: string
  updatedAt: string
  controlNumber?: string
  verificationStatus?: number
  verificationStatusName?: string
  verificationStatusColor?: string
  verifiedBySignature?: string
  verifiedAt?: string
}

export interface VerifyControlPayload {
  controlId: string
  status: number
  signature: string
}

export interface VerifyControlResponse {
  id: string
  verificationStatus: number
  verificationStatusName?: string
  verificationStatusColor?: string
  verifiedBySignature?: string
  verifiedAt?: string
}

// ─── Read functions ───────────────────────────────────────────────────────────

/**
 * Fetch all controls for a specific risk register record.
 * Used by: ControlsSection (detail tab), AssessmentForm (control selector)
 */
export const getRiskControls = async (riskRegisterId: string): Promise<RiskControlResponse[]> => {
  try {
    const response = await axiosInstance.get(`${ENDPOINT_PATHS.Risk.risks}/${riskRegisterId}/controls`)
    return response.data
  } catch (error) {
    console.error('Error fetching risk controls:', error)
    throw error
  }
}
