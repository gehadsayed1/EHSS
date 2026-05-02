import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import { evaluationRatingToApi, type CreateEvaluationRequest, type TrainingEvaluation } from '@/types/training'

/** Backend expects `[FromBody]` wrapper with a `model` property and numeric enum ratings. */
const toCreateEvaluationPayload = (body: CreateEvaluationRequest) => ({
  model: {
    sessionId: body.sessionId,
    trainerPerformance: evaluationRatingToApi(body.trainerPerformance),
    contentQuality: evaluationRatingToApi(body.contentQuality),
    overallSatisfaction: evaluationRatingToApi(body.overallSatisfaction),
    ...(body.notes != null && String(body.notes).trim() !== '' ? { notes: body.notes } : {})
  }
})

const toUpdateEvaluationPayload = (body: Partial<CreateEvaluationRequest>) => {
  const model: Record<string, unknown> = {}
  if (body.sessionId != null) model.sessionId = body.sessionId
  if (body.trainerPerformance != null) model.trainerPerformance = evaluationRatingToApi(body.trainerPerformance)
  if (body.contentQuality != null) model.contentQuality = evaluationRatingToApi(body.contentQuality)
  if (body.overallSatisfaction != null)
    model.overallSatisfaction = evaluationRatingToApi(body.overallSatisfaction)
  if (body.notes !== undefined) model.notes = body.notes
  return { model }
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
