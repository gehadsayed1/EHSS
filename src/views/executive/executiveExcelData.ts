import type { ExcelSheet, SectionGroup } from '@/components/dashboard/DashboardExcelButton'
import type { AllDashboardStatistics } from '@/server/queries/dashboardStatisticsQueries'
import type { CompanyInfo, CompanyGovernanceStatistics } from '@/server/queries/companyQueries'
import type { TaskListItemDTO } from '@/server/queries/taskQueries'
import type { UnifiedTaskSummary } from '@/types/unified-task.types'

const n = (v: unknown): number => (typeof v === 'number' ? v : 0)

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

  // last group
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
  const s = stats

  // ── Module KPIs rows ─────────────────────────────────────────────────────────
  const moduleKpiRows: (readonly (string | number | null | undefined)[])[] = [
    ...(s.risk ? [
      ['Risk', 'Total Risks', s.risk.totalRisks],
      ['Risk', 'Open', s.risk.openRisks],
      ['Risk', 'High', s.risk.highRisks],
      ['Risk', 'Very High', s.risk.veryHighRisks],
      ['Risk', 'Total Hazards', s.risk.totalHazards],
      ['Risk', 'Total Controls', s.risk.totalControls],
      ['Risk', 'Verified Controls', s.risk.verifiedControls]
    ] as const : []),
    ...(s.incident ? [
      ['Incident', 'Total Incidents', s.incident.totalIncidents],
      ['Incident', 'Open', s.incident.openIncidents],
      ['Incident', 'Closed', s.incident.closedIncidents],
      ['Incident', 'Accidents', s.incident.accidents],
      ['Incident', 'Near Misses', s.incident.nearMisses],
      ['Incident', 'Total Injuries', s.incident.totalInjuries],
      ['Incident', 'Fatalities', s.incident.fatalities],
      ['Incident', 'Open Investigations', s.incident.investigationsOpen],
      ['Incident', 'Open Corrective Actions', s.incident.correctiveActionsOpen],
      ['Incident', 'Avg Closure Days', s.incident.averageClosureDays]
    ] as const : []),
    ...(s.task ? [
      ['Task', 'Total Tasks', s.task.totalTasks],
      ['Task', 'In Progress', s.task.inProgressCount],
      ['Task', 'Completed', s.task.completedCount],
      ['Task', 'Approved', s.task.approvedCount],
      ['Task', 'Overdue', s.task.overdueCount],
      ['Task', 'Avg Completion Days', s.task.averageCompletionDays],
      ['Task', 'Approval Rate %', s.task.approvalRate]
    ] as const : []),
    ...(s.training ? [
      ['Training', 'Total Programs', s.training.totalPrograms],
      ['Training', 'Active', s.training.activePrograms],
      ['Training', 'Sessions', s.training.totalSessions],
      ['Training', 'Completed Sessions', s.training.completedSessions],
      ['Training', 'Total Attendees', s.training.totalAttendees],
      ['Training', 'Attendance Rate %', s.training.attendanceRate],
      ['Training', 'Avg Satisfaction', s.training.averageSatisfaction]
    ] as const : []),
    ...(s.equipment ? [
      ['Equipment', 'Total', s.equipment.totalEquipments],
      ['Equipment', 'Ready', s.equipment.readyCount],
      ['Equipment', 'Needs Maintenance', s.equipment.needsMaintenanceCount],
      ['Equipment', 'Damaged', s.equipment.damagedCount],
      ['Equipment', 'Expired', s.equipment.expiredCount],
      ['Equipment', 'Total Inspections', s.equipment.totalInspections],
      ['Equipment', 'Total PPMs', s.equipment.totalPpms],
      ['Equipment', 'Total Calibrations', s.equipment.totalCalibrations]
    ] as const : []),
    ...(s.confinedSpace ? [
      ['Confined Space', 'Total Permits', s.confinedSpace.totalPermits],
      ['Confined Space', 'Active', s.confinedSpace.activePermits],
      ['Confined Space', 'Approved', s.confinedSpace.approvedPermits],
      ['Confined Space', 'Completed', s.confinedSpace.completedPermits],
      ['Confined Space', 'Total Workers', s.confinedSpace.totalWorkers],
      ['Confined Space', 'Completion Rate %', s.confinedSpace.completionRate]
    ] as const : []),
    ...(s.environmental ? [
      ['Environmental', 'Total Cases', s.environmental.totalCases],
      ['Environmental', 'Open', s.environmental.openCases],
      ['Environmental', 'In Progress', s.environmental.inProgressCases],
      ['Environmental', 'Completed', s.environmental.completedCases],
      ['Environmental', 'Open Requirements', s.environmental.openRequirements],
      ['Environmental', 'Overdue Requirements', s.environmental.overdueRequirements],
      ['Environmental', 'Completion %', s.environmental.completionPercentage]
    ] as const : []),
    ...(s.evacuation ? [
      ['Evacuation', 'Total', s.evacuation.totalEvacuations],
      ['Evacuation', 'Drills', s.evacuation.drills],
      ['Evacuation', 'Actual Emergencies', s.evacuation.actualEmergencies],
      ['Evacuation', 'Completed', s.evacuation.completed],
      ['Evacuation', 'Avg Time (min)', s.evacuation.averageEvacuationTimeMinutes],
      ['Evacuation', 'Total Injuries', s.evacuation.totalInjuries]
    ] as const : []),
    ...(s.firstAid ? [
      ['First Aid', 'Total Boxes', s.firstAid.totalBoxes],
      ['First Aid', 'Active Boxes', s.firstAid.activeBoxes],
      ['First Aid', 'Total Items', s.firstAid.totalItems],
      ['First Aid', 'Expired Items', s.firstAid.expiredItems],
      ['First Aid', 'Low Stock Items', s.firstAid.lowStockItems],
      ['First Aid', 'Total Usages', s.firstAid.totalUsages],
      ['First Aid', 'Active Alerts', s.firstAid.activeAlerts]
    ] as const : []),
    ...(s.inspection ? [
      ['Inspection', 'Total', s.inspection.totalInspections],
      ['Inspection', 'Open', s.inspection.openInspections],
      ['Inspection', 'In Progress', s.inspection.inProgressInspections],
      ['Inspection', 'Closed', s.inspection.closedInspections],
      ['Inspection', 'Completion Rate %', s.inspection.completionRate],
      ['Inspection', 'Total Findings', s.inspection.totalFindings],
      ['Inspection', 'Open Findings', s.inspection.openFindings],
      ['Inspection', 'Compliance Rate %', s.inspection.complianceRate],
      ['Inspection', 'Today', s.inspection.todayInspections],
      ['Inspection', 'This Week', s.inspection.thisWeekInspections],
      ['Inspection', 'This Month', s.inspection.thisMonthInspections]
    ] as const : []),
    ...(s.audit ? [
      ['Audit', 'Total', s.audit.totalAudits],
      ['Audit', 'Open', s.audit.openAudits],
      ['Audit', 'Completed', s.audit.completedAudits],
      ['Audit', 'Total Findings', s.audit.totalFindings],
      ['Audit', 'Open Findings', s.audit.openFindings],
      ['Audit', 'Overdue Findings', s.audit.overdueFindings],
      ['Audit', 'Compliance Rate %', s.audit.complianceRate],
      ['Audit', 'Closure Rate %', s.audit.closureRate]
    ] as const : []),
    ...(s.observation ? [
      ['Observation', 'Total', s.observation.totalObservations],
      ['Observation', 'In Progress', s.observation.inProgressCount],
      ['Observation', 'Completed', s.observation.completedCount],
      ['Observation', 'Hazards', s.observation.hazardCount],
      ['Observation', 'Incidents', s.observation.incidentCount],
      ['Observation', 'Overdue', s.observation.overdueCount]
    ] as const : []),
    ...(s.documentLibrary ? [
      ['Document Library', 'Categories', s.documentLibrary.activeCategories],
      ['Document Library', 'Documents', s.documentLibrary.totalDocuments],
      ['Document Library', 'Total Usages', s.documentLibrary.totalUsages]
    ] as const : []),
    ...(s.reports ? [
      ['Reports', 'Total', s.reports.totalReports],
      ['Reports', 'Active Schedules', s.reports.activeSchedules],
      ['Reports', 'Total Schedules', s.reports.totalSchedules],
      ['Reports', 'Active KPIs', s.reports.activeKpis],
      ['Reports', 'Total KPIs', s.reports.totalKpis]
    ] as const : [])
  ]

  const moduleKpiGroups = buildGroupsFromFirstCol(moduleKpiRows)

  // ── Governance rows + groups ──────────────────────────────────────────────────
  const governanceRows: (readonly (string | number | null | undefined)[])[] = governance ? [
    ['Licenses', 'Total', governance.licenses.total],
    ['Licenses', 'Active', governance.licenses.active],
    ['Licenses', 'Expiring Soon', governance.licenses.expiringSoon],
    ['Contracts', 'Total', governance.contracts.total],
    ['Contracts', 'Active', governance.contracts.active],
    ['Contracts', 'Expiring Soon', governance.contracts.expiringSoon],
    ['Employees', 'Registered', governance.employees.totalRegistered],
    ['Employees', 'Declared', governance.employees.totalDeclared],
    ['Safety Roles', 'Total', governance.safetyRoles.totalRoles],
    ['Safety Roles', 'Active', governance.safetyRoles.activeRoles],
    ['Safety Roles', 'Assigned Employees', governance.safetyRoles.assignedEmployees],
    ['External Entities', 'Total', governance.externalEntities.total],
    ['Safety Policies', 'Total', governance.safetyPolicies.totalPolicies],
    ['Departments', 'Total', governance.departments.total],
    ['Sites', 'Total', governance.sites.total]
  ] : []

  const governanceGroups = buildGroupsFromFirstCol(governanceRows)

  return [
    // ── Company Info ────────────────────────────────────────────────────────────
    ...(company ? [{
      name: 'Company Info',
      headers: ['Field', 'Value'],
      rows: [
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
        ['Employees', company.employeeCount ?? company.totalEmployees ?? '']
      ],
      title: 'Executive Dashboard Report'
    }] : []),

    // ── Module KPIs ─────────────────────────────────────────────────────────────
    {
      name: 'Module KPIs',
      headers: ['Module', 'Metric', 'Value'],
      rows: moduleKpiRows,
      title: 'Module KPI Summary',
      groups: moduleKpiGroups
    },

    // ── Health Scores ──────────────────────────────────────────────────────────
    {
      name: 'Health Scores',
      headers: ['KPI', 'Value %', 'Data Source'],
      rows: [
        ['Compliance Rate', n(s.inspection?.complianceRate).toFixed(1), 'Inspections'],
        ['Task Approval Rate', n(s.task?.approvalRate).toFixed(1), 'Tasks'],
        ['Investigation Rate', n(s.incident?.investigationRate).toFixed(1), 'Incidents'],
        ['Training Attendance', n(s.training?.attendanceRate).toFixed(1), 'Training'],
        ['Findings Completion Rate', n(s.inspection?.findingsCompletionRate).toFixed(1), 'Inspections'],
        ['Audit Closure Rate', n(s.audit?.closureRate).toFixed(1), 'Audits'],
        ['Observation Closure %',
          s.observation?.totalObservations
            ? ((n(s.observation?.completedCount) + n(s.observation?.closedCount)) / n(s.observation?.totalObservations) * 100).toFixed(1)
            : '0',
          'Observations'
        ]
      ],
      title: 'Health Scores Overview'
    },

    // ── Alerts ──────────────────────────────────────────────────────────────────
    {
      name: 'Alerts',
      headers: ['Alert', 'Count', 'Category'],
      rows: [
        ['Open Incidents', n(s.incident?.openIncidents), 'Incidents'],
        ['Overdue Tasks', n(s.task?.overdueCount), 'Tasks'],
        ['Open Corrective Actions', n(s.incident?.correctiveActionsOpen), 'Incidents'],
        ['Open Inspection Findings', n(s.inspection?.openFindings), 'Inspections'],
        ['Active First Aid Alerts', n(s.firstAid?.activeAlerts), 'First Aid'],
        ['Open Audit Findings', n(s.audit?.openFindings), 'Audits'],
        ['Overdue Audit Findings', n(s.audit?.overdueFindings), 'Audits'],
        ['Unsafe Observations',
          n(s.observation?.hazardCount) + n(s.observation?.incidentCount) + n(s.observation?.complaintCount),
          'Observations'
        ]
      ],
      title: 'Active Alerts'
    },

    // ── Global KPIs ─────────────────────────────────────────────────────────────
    {
      name: 'Global KPIs',
      headers: ['KPI', 'Value', 'Description'],
      rows: [
        ['Total Risks', n(s.risk?.totalRisks), 'Risk register entries'],
        ['Total Incidents', n(s.incident?.totalIncidents), 'Incident records'],
        ['Total Tasks', n(s.task?.totalTasks), 'Safety task items'],
        ['Overdue Tasks', n(s.task?.overdueCount), 'Tasks past deadline'],
        ['Total Audits', n(s.audit?.totalAudits), 'Audit records']
      ],
      title: 'Key Performance Indicators'
    },

    // ── My Tasks ────────────────────────────────────────────────────────────────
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

    // ── Governance ──────────────────────────────────────────────────────────────
    ...(governance ? [{
      name: 'Governance',
      headers: ['Section', 'Metric', 'Value'],
      rows: governanceRows,
      title: 'Corporate Governance Summary',
      groups: governanceGroups
    }] : []),

    // ── Task Summary ────────────────────────────────────────────────────────────
    ...(taskSummary ? [{
      name: 'Task Summary',
      headers: ['Status', 'Count'],
      rows: [
        ['Total', taskSummary.total],
        ['Open', taskSummary.open],
        ['In Progress', taskSummary.inProgress],
        ['Pending', taskSummary.pending],
        ['Completed', taskSummary.completed],
        ['Approved', taskSummary.approved],
        ['Closed', taskSummary.closed],
        ['Overdue', taskSummary.overdue],
        ['Rejected', taskSummary.rejected],
        ['Draft', taskSummary.draft]
      ],
      title: 'Task Summary'
    }] : [])
  ]
}
