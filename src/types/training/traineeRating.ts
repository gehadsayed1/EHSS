/** API enum for trainee / session attendance star rating (EHSS). */
export const TRAINEE_RATING_CODES = ['OneStar', 'TwoStars', 'ThreeStars', 'FourStars', 'FiveStars'] as const

export type TraineeRatingCode = (typeof TRAINEE_RATING_CODES)[number]

/** Wire: API expects int ordinals 0–4 (typical .NET enum order). */
const TRAINEE_RATING_CODE_TO_API: Record<TraineeRatingCode, number> = {
  OneStar: 0,
  TwoStars: 1,
  ThreeStars: 2,
  FourStars: 3,
  FiveStars: 4
}

const TRAINEE_RATING_API_TO_CODE: Record<number, TraineeRatingCode> = {
  0: 'OneStar',
  1: 'TwoStars',
  2: 'ThreeStars',
  3: 'FourStars',
  4: 'FiveStars'
}

/** Serialize UI / name form values for PUT body. */
export function traineeRatingToApi(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === '') return null
  if (typeof value === 'number') {
    const i = Math.trunc(value)
    if (i >= 0 && i <= 4) return i

    return null
  }
  if (TRAINEE_RATING_CODES.includes(value as TraineeRatingCode)) return TRAINEE_RATING_CODE_TO_API[value as TraineeRatingCode]
  const n = Number(value)
  if (Number.isInteger(n) && n >= 0 && n <= 4) return n

  return null
}

/** Normalize GET response for selects (numeric enum or name string). */
export function traineeRatingFromApi(value: string | number | null | undefined): TraineeRatingCode | '' {
  if (value === null || value === undefined || value === '') return ''
  if (typeof value === 'number') {
    const i = Math.trunc(value)
    if (i >= 0 && i <= 4) return TRAINEE_RATING_API_TO_CODE[i] ?? ''

    return ''
  }
  const s = String(value)
  if (TRAINEE_RATING_CODES.includes(s as TraineeRatingCode)) return s as TraineeRatingCode
  const n = Number(s)
  if (Number.isInteger(n) && n >= 0 && n <= 4) return TRAINEE_RATING_API_TO_CODE[n] ?? ''

  return ''
}

export type TraineeRatingDict = Partial<{
  oneStar: string
  oneStarDesc: string
  twoStars: string
  twoStarsDesc: string
  threeStars: string
  threeStarsDesc: string
  fourStars: string
  fourStarsDesc: string
  fiveStars: string
  fiveStarsDesc: string
}>

const CODE_KEYS: Record<TraineeRatingCode, { label: keyof TraineeRatingDict; desc: keyof TraineeRatingDict }> = {
  OneStar: { label: 'oneStar', desc: 'oneStarDesc' },
  TwoStars: { label: 'twoStars', desc: 'twoStarsDesc' },
  ThreeStars: { label: 'threeStars', desc: 'threeStarsDesc' },
  FourStars: { label: 'fourStars', desc: 'fourStarsDesc' },
  FiveStars: { label: 'fiveStars', desc: 'fiveStarsDesc' }
}

const FALLBACK: Record<TraineeRatingCode, { label: string; desc: string }> = {
  OneStar: { label: 'One star', desc: 'Poor' },
  TwoStars: { label: 'Two stars', desc: 'Fair' },
  ThreeStars: { label: 'Three stars', desc: 'Good' },
  FourStars: { label: 'Four stars', desc: 'Very good' },
  FiveStars: { label: 'Five stars', desc: 'Excellent' }
}

/** Labels + short descriptions from i18n `training.traineeRating`. */
export function buildTraineeRatingMeta(t: TraineeRatingDict): Record<TraineeRatingCode, { label: string; desc: string }> {
  const out = {} as Record<TraineeRatingCode, { label: string; desc: string }>
  for (const code of TRAINEE_RATING_CODES) {
    const { label: lk, desc: dk } = CODE_KEYS[code]
    const fb = FALLBACK[code]
    out[code] = {
      label: (t[lk] as string | undefined) || fb.label,
      desc: (t[dk] as string | undefined) || fb.desc
    }
  }
  return out
}

export function traineeRatingDisplay(code: string | null | undefined, t: TraineeRatingDict): string {
  if (code == null || code === '') return '—'
  const meta = buildTraineeRatingMeta(t)[code as TraineeRatingCode]
  return meta ? `${meta.label} (${meta.desc})` : code
}
