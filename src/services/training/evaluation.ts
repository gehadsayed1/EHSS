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

/** Map one evaluation row — API may use camelCase or PascalCase (.NET default). */
function mapEvaluationApiRow(raw: unknown): TrainingEvaluation | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  const id = r.id ?? r.Id
  const sessionId = r.sessionId ?? r.SessionId
  if (id == null || String(id) === '' || sessionId == null || String(sessionId) === '') return null

  const str = (v: unknown): string | undefined => {
    if (v === null || v === undefined) return undefined
    const s = String(v).trim()
    return s === '' ? undefined : s
  }

  const notes =
    str(r.notes ?? r.Notes ?? r.note ?? r.Note ?? r.comments ?? r.Comments ?? r.remark ?? r.Remark) ?? undefined
  const notesAr = str(r.notesAr ?? r.NotesAr ?? r.noteAr ?? r.NoteAr) ?? undefined

  return {
    id: String(id),
    sessionId: String(sessionId),
    trainerPerformance: (r.trainerPerformance ?? r.TrainerPerformance) as TrainingEvaluation['trainerPerformance'],
    contentQuality: (r.contentQuality ?? r.ContentQuality) as TrainingEvaluation['contentQuality'],
    overallSatisfaction: (r.overallSatisfaction ?? r.OverallSatisfaction) as TrainingEvaluation['overallSatisfaction'],
    trainerPerformanceName: (r.trainerPerformanceName ?? r.TrainerPerformanceName) as string | null | undefined,
    contentQualityName: (r.contentQualityName ?? r.ContentQualityName) as string | null | undefined,
    overallSatisfactionName: (r.overallSatisfactionName ?? r.OverallSatisfactionName) as string | null | undefined,
    trainerPerformanceStars: (r.trainerPerformanceStars ?? r.TrainerPerformanceStars) as string | null | undefined,
    contentQualityStars: (r.contentQualityStars ?? r.ContentQualityStars) as string | null | undefined,
    overallSatisfactionStars: (r.overallSatisfactionStars ?? r.OverallSatisfactionStars) as string | null | undefined,
    evaluatedById: (r.evaluatedById ?? r.EvaluatedById) as string | null | undefined,
    evaluatedByName: (r.evaluatedByName ?? r.EvaluatedByName) as string | null | undefined,
    sessionNumber: (r.sessionNumber ?? r.SessionNumber) as string | null | undefined,
    notes,
    notesAr,
    createdAt: (r.createdAt ?? r.CreatedAt) as string | undefined
  }
}

export const createEvaluation = async (body: CreateEvaluationRequest) => {
  const { data } = await axiosInstance.post(ENDPOINT_PATHS.training.evaluations.base, toWireEvaluationPayload(body))


return data
}

export const updateEvaluation = async (id: string, body: CreateEvaluationRequest) => {
  const { data } = await axiosInstance.put(ENDPOINT_PATHS.training.evaluations.byId(id), toWireEvaluationPayload(body))

return data
}

export const deleteEvaluation = async (id: string) => {
  const { data } = await axiosInstance.delete(ENDPOINT_PATHS.training.evaluations.byId(id))

return data
}

export const getEvaluationsForSession = async (sessionId: string): Promise<TrainingEvaluation[]> => {
  const { data } = await axiosInstance.get(ENDPOINT_PATHS.training.sessions.sessionEvaluations(sessionId))

  const rows: unknown[] = Array.isArray(data) ? data : data?.items && Array.isArray(data.items) ? data.items : []

  return rows.map(mapEvaluationApiRow).filter((x): x is TrainingEvaluation => x != null)
}
