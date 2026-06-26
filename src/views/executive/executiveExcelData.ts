import type { ExcelSheet, SectionGroup } from '@/components/dashboard/DashboardExcelButton'
import type { AllDashboardStatistics } from '@/server/queries/dashboardStatisticsQueries'
import type { CompanyInfo, CompanyGovernanceStatistics } from '@/server/queries/companyQueries'
import type { TaskListItemDTO } from '@/server/queries/taskQueries'
import type { UnifiedTaskSummary } from '@/types/unified-task.types'
import {
  buildModuleKpiRows2D,
  buildHealthScoreRows,
  buildComputedFieldRows,
  ALERT_FIELDS,
  GLOBAL_KPI_FIELDS,
  buildGovernanceRows,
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

export function buildExecutiveExcelSheets(
  stats: AllDashboardStatistics,
  company: CompanyInfo | null,
  governance: CompanyGovernanceStatistics | null,
  myTasks: TaskListItemDTO[],
  taskSummary: UnifiedTaskSummary | null
): ExcelSheet[] {
  const locale = 'en'

  // ── Company Info ────────────────────────────────────────────────────────────
  const companyRows: (readonly (string | number | null | undefined)[])[] = company
    ? [
        ['Name (EN)', company.name ?? ''],
        ['Name (AR)', company.nameAr ?? ''],
        ['Activity (EN)', company.activityName ?? ''],
        ['Activity (AR)', company.activityNameAr ?? ''],
        ['Commercial Register', company.commercialRegister ?? ''],
        ['Tax Number', company.taxNumber ?? ''],
        ['Industrial License', company.industrialLicense ?? ''],
        ['Phone', company.phoneNumber ?? company.phone ?? ''],
        ['Email', company.email ?? ''],
        ['Website', company.website ?? ''],
        ['Address', company.address ?? company.addressAr ?? ''],
        ['City', company.cityName ?? company.cityNameAr ?? ''],
        ['Region', company.regionName ?? company.regionNameAr ?? ''],
        ['Postal Code', company.postalCode ?? ''],
        ['Employees', company.employeeCount ?? company.totalEmployees ?? '']
      ]
    : []

  // ── Module KPIs ─────────────────────────────────────────────────────────────
  const moduleKpiRows = buildModuleKpiRows2D(stats, locale, 'executive') as (string | number | null | undefined)[][]
  const moduleKpiGroups = buildGroupsFromFirstCol(moduleKpiRows)

  // ── Health Scores ──────────────────────────────────────────────────────────
  const healthRows = buildHealthScoreRows(stats, locale, 'executive')

  // ── Alerts ──────────────────────────────────────────────────────────────────
  const alertRows = buildComputedFieldRows(ALERT_FIELDS, stats, locale)

  // ── Global KPIs ─────────────────────────────────────────────────────────────
  const globalKpiRows = buildComputedFieldRows(GLOBAL_KPI_FIELDS, stats, locale)

  // ── Governance ──────────────────────────────────────────────────────────────
  const gov = governance ? buildGovernanceRows(governance, locale) : null
  const govRows = gov ? (gov.rows as (string | number | null | undefined)[][]) : []
  const govGroups = gov ? buildGroupsFromFirstCol(govRows) : []

  // ── Task Summary ────────────────────────────────────────────────────────────
  const taskRows = buildTaskSummaryRows(taskSummary, locale) as (string | number | null | undefined)[][]

  return [
    ...(company ? [{
      name: 'Company Info',
      headers: ['Field', 'Value'],
      rows: companyRows,
      title: 'Executive Dashboard Report'
    }] : []),

    {
      name: 'Module KPIs',
      headers: ['Module', 'Metric', 'Value'],
      rows: moduleKpiRows,
      title: 'Module KPI Summary',
      groups: moduleKpiGroups
    },

    {
      name: 'Health Scores',
      headers: ['KPI', 'Value %', 'Data Source'],
      rows: healthRows,
      title: 'Health Scores Overview'
    },

    {
      name: 'Alerts',
      headers: ['Alert', 'Count', 'Category'],
      rows: alertRows,
      title: 'Active Alerts'
    },

    {
      name: 'Global KPIs',
      headers: ['KPI', 'Value', 'Description'],
      rows: globalKpiRows,
      title: 'Key Performance Indicators'
    },

    ...(myTasks.length > 0 ? [{
      name: 'My Tasks',
      headers: ['Task #', 'Title', 'Status', 'Priority', 'Due Date', 'Assigned To', 'Source', 'Created'],
      rows: myTasks.map(t => [
        t.taskNumber,
        t.title,
        t.statusName,
        t.priority != null ? String(t.priority) : '',
        t.dueDate ?? '',
        t.assignedToUserName ?? '',
        t.sourceName,
        t.createdAt
      ]),
      title: 'My Assigned Tasks'
    }] : []),

    ...(governance ? [{
      name: 'Governance',
      headers: ['Section', 'Metric', 'Value'],
      rows: govRows,
      title: 'Corporate Governance Summary',
      groups: govGroups
    }] : []),

    ...(taskSummary ? [{
      name: 'Task Summary',
      headers: ['Status', 'Count'],
      rows: taskRows,
      title: 'Task Summary'
    }] : [])
  ]
}
