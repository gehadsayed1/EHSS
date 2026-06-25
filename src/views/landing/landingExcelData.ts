import type { ExcelSheet, SectionGroup } from '@/components/dashboard/DashboardExcelButton'
import type { AllDashboardStatistics } from '@/server/queries/dashboardStatisticsQueries'
import type { UnifiedTaskSummary } from '@/types/unified-task.types'
import {
  buildModuleKpiRows2D,
  buildHealthScoreRows,
  buildComputedFieldRows,
  SUMMARY_ALERT_FIELDS,
  buildTaskSummaryRows
} from '@/configs/dashboardExportConfig'

function buildGroupsFromFirstCol(rows: readonly (readonly (string | number | null | undefined)[])[]): SectionGroup[] {
  const groups: SectionGroup[] = []
  let startRow = 0

  for (let i = 1; i < rows.length; i++) {
    const prevVal = String(rows[i - 1][0] ?? '')
    const currVal = String(rows[i][0] ?? '')

    if (currVal !== prevVal) {
      groups.push({ title: prevVal, startRow, endRow: i - 1 })
      startRow = i
    }
  }

  if (rows.length > 0) {
    groups.push({ title: String(rows[startRow][0] ?? ''), startRow, endRow: rows.length - 1 })
  }

  return groups
}

export function buildLandingExcelSheets(
  stats: AllDashboardStatistics,
  taskSummary: UnifiedTaskSummary | null
): ExcelSheet[] {
  const locale = 'en'

  // ── Module KPIs ─────────────────────────────────────────────────────────────
  const moduleKpiRows = buildModuleKpiRows2D(stats, locale, 'landing')
  const moduleKpiGroups = buildGroupsFromFirstCol(moduleKpiRows)

  // ── Summary & Alerts ────────────────────────────────────────────────────────
  const alertRows = buildComputedFieldRows(SUMMARY_ALERT_FIELDS, stats, locale)
  const alertGroups = buildGroupsFromFirstCol(alertRows)

  // ── Health Scores ──────────────────────────────────────────────────────────
  const healthRows = buildHealthScoreRows(stats, locale, 'landing')

  // ── Task Summary ────────────────────────────────────────────────────────────
  const taskRows = buildTaskSummaryRows(taskSummary, locale)

  return [
    {
      name: 'Module KPIs',
      headers: ['Module', 'Metric', 'Value'],
      rows: moduleKpiRows,
      title: 'Module KPI Summary',
      groups: moduleKpiGroups
    },

    {
      name: 'Summary & Alerts',
      headers: ['Category', 'Metric', 'Value'],
      rows: alertRows,
      title: 'Summary & Active Alerts',
      groups: alertGroups
    },

    {
      name: 'Health Scores',
      headers: ['KPI', 'Value %', 'Data Source'],
      rows: healthRows,
      title: 'Health Scores Overview'
    },

    ...(taskSummary ? [{
      name: 'Task Summary',
      headers: ['Status', 'Count'],
      rows: taskRows,
      title: 'Task Summary'
    }] : [])
  ]
}
