/** Form / UI select values. API wire format uses enum ordinals 0–4 on `trainerPerformance`, `contentQuality`, `overallSatisfaction`. */
export type EvaluationRatingUi = 'Poor' | 'Fair' | 'Good' | 'VeryGood' | 'Excellent'

const RATING_KEYS = new Set<string>(['Poor', 'Fair', 'Good', 'VeryGood', 'Excellent'])

/** Maps UI / API string names to `EvaluationRating` integer (typical .NET enum). */
const EVALUATION_RATING_TO_API: Record<string, number> = {
  Poor: 0,
  Fair: 1,
  Good: 2,
  VeryGood: 3,
  Excellent: 4
}

export interface TrainingEvaluation {
  id: string
  sessionId: string
  trainerPerformance?: string | number
  contentQuality?: string | number
  overallSatisfaction?: string | number
  /** Backend display labels (prefer when not a useless placeholder like `"0"`). */
  trainerPerformanceName?: string | null
  contentQualityName?: string | null
  overallSatisfactionName?: string | null
  /** Backend pre-formatted star strings, e.g. repeated ⭐ */
  trainerPerformanceStars?: string | null
  contentQualityStars?: string | null
  overallSatisfactionStars?: string | null
  evaluatedById?: string | null
  evaluatedByName?: string | null
  sessionNumber?: string | null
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

/** Legacy responses may still return numeric `EvaluationRating` ordinals. */
const EVALUATION_RATING_FROM_API: Record<number, string> = {
  0: 'Poor',
  1: 'Fair',
  2: 'Good',
  3: 'VeryGood',
  4: 'Excellent'
}

/** Normalize API value for form `select` (string enum or legacy number). */
export function evaluationRatingFromApi(value: string | number | null | undefined): EvaluationRatingUi {
  if (value === null || value === undefined || value === '') return 'Good'
  if (typeof value === 'number') return (EVALUATION_RATING_FROM_API[value] as EvaluationRatingUi) ?? 'Good'
  const s = String(value)
  if (RATING_KEYS.has(s)) return s as EvaluationRatingUi

return 'Good'
}

/** Serialize rating for POST/PUT body (integers 0–4). */
export function evaluationRatingToApi(value: string | number): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    const n = Math.trunc(value)
    if (n >= 0 && n <= 4) return n
  }
  const key = String(value)
  if (key in EVALUATION_RATING_TO_API) return EVALUATION_RATING_TO_API[key]

  return 2
}

/** Display API number or string in lists / cards. */
export function evaluationRatingLabel(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === '') return '—'
  if (typeof value === 'number') return EVALUATION_RATING_FROM_API[value] ?? String(value)
  const s = String(value)
  if (RATING_KEYS.has(s)) return s
  const n = Number(s)
  if (Number.isFinite(n) && Number.isInteger(n) && n >= 0 && n <= 4) return EVALUATION_RATING_FROM_API[n] ?? s

  return s
}

/** Use backend `*Name` when it looks like a real label; otherwise derive from numeric rating. */
export function evaluationDisplayName(
  numeric: string | number | null | undefined,
  backendName: string | null | undefined
): string {
  const trimmed = backendName != null ? String(backendName).trim() : ''
  if (trimmed && trimmed !== '0') return trimmed

  return evaluationRatingLabel(numeric)
}
