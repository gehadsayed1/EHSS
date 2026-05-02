import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import type { CreateEvaluationRequest, TrainingEvaluation } from '@/types/training'

export const createEvaluation = async (body: CreateEvaluationRequest) => {
  const { data } = await axiosInstance.post(ENDPOINT_PATHS.training.evaluations.base, body)
  return data
}

export const updateEvaluation = async (id: string, body: Partial<CreateEvaluationRequest>) => {
  const { data } = await axiosInstance.put(`${ENDPOINT_PATHS.training.evaluations.base}/${id}`, body)
  return data
}

export const getEvaluationsForSession = async (sessionId: string): Promise<TrainingEvaluation[]> => {
  try {
    const { data } = await axiosInstance.get(ENDPOINT_PATHS.training.sessions.sessionEvaluations(sessionId))
    if (Array.isArray(data)) return data
    if (data?.items && Array.isArray(data.items)) return data.items
    return []
  } catch {
    return []
  }
}
