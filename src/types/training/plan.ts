export interface TrainingPlan {
  id: string
  title: string
  titleAr: string
  year: number
  description: string
  descriptionAr: string
  status: number
  createdAt: string
  createdByName?: string | null
  /** When API embeds sessions on the plan; otherwise use sessionCount. */
  sessions?: unknown[] | null
  sessionCount?: number
}
