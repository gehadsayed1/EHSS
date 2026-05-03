import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import { evaluationRatingToApi, type CreateEvaluationRequest, type TrainingEvaluation } from '@/types/training'

const toCreateEvaluationPayload = (body: CreateEvaluationRequest) => {
  const payload: any = {
    sessionId: body.sessionId,
    trainerPerformance: evaluationRatingToApi(body.trainerPerformance),
    contentQuality: evaluationRatingToApi(body.contentQuality),
    overallSatisfaction: evaluationRatingToApi(body.overallSatisfaction)
  }

  if (body.notes != null && String(body.notes).trim() !== '') payload.notes = body.notes
  if (body.notesAr != null && String(body.notesAr).trim() !== '') payload.notesAr = body.notesAr

return payload
}

const toUpdateEvaluationPayload = (body: Partial<CreateEvaluationRequest>) => {
  const payload: Record<string, unknown> = {}

  if (body.sessionId != null) payload.sessionId = body.sessionId
  if (body.trainerPerformance != null) payload.trainerPerformance = evaluationRatingToApi(body.trainerPerformance)
  if (body.contentQuality != null) payload.contentQuality = evaluationRatingToApi(body.contentQuality)
  if (body.overallSatisfaction != null)
    payload.overallSatisfaction = evaluationRatingToApi(body.overallSatisfaction)
  if (body.notes !== undefined) payload.notes = body.notes
  if (body.notesAr !== undefined) payload.notesAr = body.notesAr

return payload
}

export const createEvaluation = async (body: CreateEvaluationRequest) => {
  const { data } = await axiosInstance.post(ENDPOINT_PATHS.training.evaluations.base, toCreateEvaluationPayload(body))


return data
}

export const updateEvaluation = async (id: string, body: Partial<CreateEvaluationRequest>) => {
  const { data } = await axiosInstance.put(
    `${ENDPOINT_PATHS.training.evaluations.base}/${id}`,
    toUpdateEvaluationPayload(body)
  )


return data
}

export const getEvaluationsForSession = async (sessionId: string): Promise<TrainingEvaluation[]> => {
  const { data } = await axiosInstance.get(ENDPOINT_PATHS.training.sessions.sessionEvaluations(sessionId))

  if (Array.isArray(data)) return data
  if (data?.items && Array.isArray(data.items)) return data.items

return []
}
