import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import { evaluationRatingToApi, type CreateEvaluationRequest, type TrainingEvaluation } from '@/types/training'

/** Wire body: `sessionId`, numeric ratings, `notes` / `notesAr` strings. */
const toWireEvaluationPayload = (body: CreateEvaluationRequest) => ({
  sessionId: body.sessionId,
  trainerPerformance: evaluationRatingToApi(body.trainerPerformance),
  contentQuality: evaluationRatingToApi(body.contentQuality),
  overallSatisfaction: evaluationRatingToApi(body.overallSatisfaction),
  notes: body.notes ?? '',
  notesAr: body.notesAr ?? ''
})

export const createEvaluation = async (body: CreateEvaluationRequest) => {
  const { data } = await axiosInstance.post(ENDPOINT_PATHS.training.evaluations.base, toWireEvaluationPayload(body))


return data
}

/** Root `{ model }` required by backend binder for PUT. Inner shape matches create (no `id` in body — id is route param). */
export const updateEvaluation = async (id: string, body: CreateEvaluationRequest) => {
  const { data } = await axiosInstance.put(`${ENDPOINT_PATHS.training.evaluations.base}/${id}`, {
    model: toWireEvaluationPayload(body)
  })


return data
}

export const getEvaluationsForSession = async (sessionId: string): Promise<TrainingEvaluation[]> => {
  const { data } = await axiosInstance.get(ENDPOINT_PATHS.training.sessions.sessionEvaluations(sessionId))

  if (Array.isArray(data)) return data
  if (data?.items && Array.isArray(data.items)) return data.items

return []
}
