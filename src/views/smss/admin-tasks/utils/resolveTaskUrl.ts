import type { UnifiedTaskItemDTO } from '@/types/unified-task.types'

const DETAIL_ROUTES: Record<number, string> = {
  1: '/operations-safety/inspections/',
  2: '/operations-safety/audits/',
  3: '/incidents/',
  4: '/incidents/',
  5: '/apps/risk/',
  6: '/task/',
  7: '/operations-safety/environmental-cases/',
  8: '/operations-safety/confined-spaces/',
  9: '/operations-safety/work-permits/',
  10: '/apps/risk/',
  11: '/apps/risk/',
  12: '/risk-management/job-risk-analysis/',
  13: '/operations-safety/evacuations/',
  14: '/operations-safety/equipment/',
  15: '/operations-safety/equipment/',
  16: '/operations-safety/equipment/',
  17: '/risk-management/hazard-identification/',
  18: '/apps/risk/',
  19: '/operations-safety/environmental-cases/',
}

const DETAIL_SUFFIX: Partial<Record<number, string>> = {
  5: '/controls',
  10: '/reviews',
  11: '/assessments',
}

const DETAIL_TAB: Partial<Record<number, string>> = {
  1: 'overview',
  2: 'overview',
  3: 'corrective-actions',
  4: 'investigations',
  6: '0',
  7: 'requirements',
  8: '0',
  9: '0',
  13: 'overview',
  14: 'inspections',
  15: 'ppms',
  16: 'calibrations',
  18: 'overview',
  19: 'requirements',
}

export function resolveTaskUrl(row: UnifiedTaskItemDTO, lang: string): string | null {
  const baseRoute = DETAIL_ROUTES[row.sourceType]

  if (baseRoute) {
    const suffix = DETAIL_SUFFIX[row.sourceType] ?? ''
    const tab = DETAIL_TAB[row.sourceType]
    const qs = tab ? `?tab=${tab}` : ''

    return `/${lang}${baseRoute}${row.sourceId}${suffix}${qs}`
  }

  return null
}