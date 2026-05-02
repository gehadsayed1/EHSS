/** API enum for trainee / session attendance star rating (EHSS). */
export const TRAINEE_RATING_CODES = ['OneStar', 'TwoStars', 'ThreeStars', 'FourStars', 'FiveStars'] as const

export type TraineeRatingCode = (typeof TRAINEE_RATING_CODES)[number]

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
