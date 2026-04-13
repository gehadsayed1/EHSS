import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

export interface RiskAssessmentData {
  riskRegisterId: string
  hazardId?: string
  assessmentDate: string
  inherentLikelihood: number
  inherentSeverity: number
  existingControls: string
  existingControlsAr: string
  residualLikelihood: number
  residualSeverity: number
  decision: number
  notes: string
  notesAr: string
}

export interface RiskAssessmentResponse extends RiskAssessmentData {
  id: string
  assessorName?: string
  createdAt: string
  updatedAt: string | null
}

export const getRiskAssessments = async (riskId: string): Promise<RiskAssessmentResponse[]> => {
  const url = `${ENDPOINT_PATHS.Risk.risks}/${riskId}/assessments`
  const response = await axiosInstance.get(url)
  return response.data
}

export const createRiskAssessment = async (payload: RiskAssessmentData): Promise<RiskAssessmentResponse> => {
  const response = await axiosInstance.post(ENDPOINT_PATHS.Risk.assessments, payload)
  return response.data
}

export const updateRiskAssessment = async (
  id: string,
  payload: RiskAssessmentData
): Promise<RiskAssessmentResponse> => {
  const response = await axiosInstance.put(`${ENDPOINT_PATHS.Risk.assessments}/${id}`, payload)
  return response.data
}

export const deleteRiskAssessment = async (id: string): Promise<void> => {
  await axiosInstance.delete(`${ENDPOINT_PATHS.Risk.assessments}/${id}`)
}

export const generateAssessmentNumber = async (): Promise<string> => {
  const response = await axiosInstance.get(`${ENDPOINT_PATHS.Risk.assessments}/generate-number`)
  return response.data
}
