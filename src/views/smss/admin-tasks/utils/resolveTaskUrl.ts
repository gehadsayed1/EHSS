import type { UnifiedTaskItemDTO } from '@/types/unified-task.types'

const DETAIL_ROUTES: Record<number, string> = {
  1: '/operations-safety/inspections/',
  2: '/operations-safety/audits/',
  4: '/incidents/',
  5: '/apps/risk/',
  6: '/task/',
  8: '/operations-safety/confined-spaces/',
  9: '/operations-safety/work-permits/',
  10: '/apps/risk/',
  11: '/apps/risk/',
  12: '/risk-management/job-risk-analysis/',
  13: '/operations-safety/evacuations/',
  17: '/risk-management/hazard-identification/',
  18: '/apps/risk/',
  19: '/operations-safety/environmental-cases/',
}

const DETAIL_SUFFIX: Partial<Record<number, string>> = {
  5: '/controls',
  10: '/reviews',
  11: '/assessments',
}

const LIST_ROUTES: Record<number, string> = {
  3: '/operations-safety/corrective-lists',
  7: '/operations-safety/environmental-cases',
  14: '/operations-safety/equipment/inspections',
  15: '/operations-safety/equipment/ppms',
  16: '/operations-safety/equipment/calibrations',
}

export function resolveTaskUrl(row: UnifiedTaskItemDTO, lang: string): string | null {
  const baseRoute = DETAIL_ROUTES[row.sourceType]

  if (baseRoute) {
    const suffix = DETAIL_SUFFIX[row.sourceType] ?? ''

    return `/${lang}${baseRoute}${row.sourceId}${suffix}`
  }

  const listRoute = LIST_ROUTES[row.sourceType]

  if (listRoute) {
    return `/${lang}${listRoute}`
  }

  return null
}