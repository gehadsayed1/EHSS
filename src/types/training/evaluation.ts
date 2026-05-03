/** UI / form values — sent to API as numeric `EvaluationRating` (see `evaluationRatingToApi`). */
export type EvaluationRatingUi = 'Poor' | 'Fair' | 'Good' | 'VeryGood' | 'Excellent'

export interface TrainingEvaluation {
  id: string
  sessionId: string
  trainerPerformance?: string | number
  contentQuality?: string | number
  overallSatisfaction?: string | number
  notes?: string
  notesAr?: string
  createdAt?: string
}

export interface CreateEvaluationRequest {
  sessionId: string
  trainerPerformance: string
  contentQuality: string
  overallSatisfaction: string
  notes?: string
  notesAr?: string
}

/** Maps UI rating to API enum ordinal (EHSS.Core.Enums.EvaluationRating: Poor…Excellent). */
const EVALUATION_RATING_TO_API: Record<string, number> = {
  Poor: 0,
  Fair: 1,
  Good: 2,
  VeryGood: 3,
  Excellent: 4
}

const EVALUATION_RATING_FROM_API: Record<number, string> = {
  0: 'Poor',
  1: 'Fair',
  2: 'Good',
  3: 'VeryGood',
  4: 'Excellent'
}

export function evaluationRatingToApi(value: string): number {
  return EVALUATION_RATING_TO_API[value] ?? 2
}

/** Display API number or string in lists / cards. */
export function evaluationRatingLabel(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === '') return '—'
  if (typeof value === 'number') return EVALUATION_RATING_FROM_API[value] ?? String(value)

return value
}
