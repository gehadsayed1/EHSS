import type { ExcelSheet, SectionGroup } from '@/components/dashboard/DashboardExcelButton'
import type { AllDashboardStatistics } from '@/server/queries/dashboardStatisticsQueries'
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

  if (rows.length > 0) {
    groups.push({ title: String(rows[startRow][0] ?? ''), startRow, endRow: rows.length - 1 })
  }

  return groups
}

export function buildLandingExcelSheets(
  stats: AllDashboardStatistics,
  taskSummary: UnifiedTaskSummary | null
): ExcelSheet[] {
  const s = stats

  const overdueTotal = n(s.task?.overdueCount) + n(s.incident?.overdueTasks)
  const highRisks = n(s.risk?.highRisks) + n(s.risk?.veryHighRisks)
  const openAuditFindings = n(s.audit?.openFindings)
  const overdueAuditFindings = n(s.audit?.overdueFindings)
  const unsafeObservations = n(s.observation?.hazardCount) + n(s.observation?.incidentCount) + n(s.observation?.complaintCount)
  const overdueEnvReqs = n(s.environmental?.overdueRequirements)
  const damagedEquipment = n(s.equipment?.damagedCount) + n(s.equipment?.expiredCount)
  const openInspFindings = n(s.inspection?.openFindings)

  // ── Module KPIs rows ─────────────────────────────────────────────────────────
  const moduleKpiRows: (readonly (string | number | null | undefined)[])[] = [
    ...(s.risk ? [
      ['Risk', 'Total Risks', s.risk.totalRisks],
      ['Risk', 'Open', s.risk.openRisks],
      ['Risk', 'In Progress', s.risk.inProgressRisks],
      ['Risk', 'Monitored', s.risk.monitoredRisks],
      ['Risk', 'Closed', s.risk.closedRisks],
      ['Risk', 'Low', s.risk.lowRisks],
      ['Risk', 'Medium', s.risk.mediumRisks],
      ['Risk', 'High', s.risk.highRisks],
      ['Risk', 'Very High', s.risk.veryHighRisks],
      ['Risk', 'Total Hazards', s.risk.totalHazards],
      ['Risk', 'Total Controls', s.risk.totalControls],
      ['Risk', 'Verified Controls', s.risk.verifiedControls],
      ['Risk', 'Total JSAs', s.risk.totalJSAs],
      ['Risk', 'Approved JSAs', s.risk.approvedJSAs]
    ] as const : []),
    ...(s.incident ? [
      ['Incident', 'Total Incidents', s.incident.totalIncidents],
      ['Incident', 'Open', s.incident.openIncidents],
      ['Incident', 'Closed', s.incident.closedIncidents],
      ['Incident', 'Under Investigation', s.incident.underInvestigation],
      ['Incident', 'Pending Completion', s.incident.pendingCompletion],
      ['Incident', 'Accidents', s.incident.accidents],
      ['Incident', 'Incidents (non-accident)', s.incident.incidents],
      ['Incident', 'Near Misses', s.incident.nearMisses],
      ['Incident', 'Total Injuries', s.incident.totalInjuries],
      ['Incident', 'Serious Injuries', s.incident.seriousInjuries],
      ['Incident', 'Minor Injuries', s.incident.minorInjuries],
      ['Incident', 'First Aid Cases', s.incident.firstAidCases],
      ['Incident', 'Fatalities', s.incident.fatalities],
      ['Incident', 'Open Investigations', s.incident.investigationsOpen],
      ['Incident', 'Open Corrective Actions', s.incident.correctiveActionsOpen],
      ['Incident', 'Avg Closure Days', s.incident.averageClosureDays],
      ['Incident', 'Investigation Rate %', s.incident.investigationRate],
      ['Incident', 'Employee Injuries', s.incident.employeeInjuries],
      ['Incident', 'Non-Employee Injuries', s.incident.nonEmployeeInjuries]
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
      ['Training', 'Planned Sessions', s.training.plannedSessions],
      ['Training', 'Completed Sessions', s.training.completedSessions],
      ['Training', 'Total Attendees', s.training.totalAttendees],
      ['Training', 'Present', s.training.presentCount],
      ['Training', 'Absent', s.training.absentCount],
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
      ['Equipment', 'Total Calibrations', s.equipment.totalCalibrations],
      ['Equipment', 'Overdue Calibrations', s.equipment.overdueCalibrations],
      ['Equipment', 'Upcoming PPMs', s.equipment.upcomingPpms]
    ] as const : []),
    ...(s.confinedSpace ? [
      ['Confined Space', 'Total Permits', s.confinedSpace.totalPermits],
      ['Confined Space', 'Active', s.confinedSpace.activePermits],
      ['Confined Space', 'Approved', s.confinedSpace.approvedPermits],
      ['Confined Space', 'In Progress', s.confinedSpace.inProgressPermits],
      ['Confined Space', 'Completed', s.confinedSpace.completedPermits],
      ['Confined Space', 'Closed', s.confinedSpace.closedPermits],
      ['Confined Space', 'Total Workers', s.confinedSpace.totalWorkers],
      ['Confined Space', 'Workers Acknowledged', s.confinedSpace.workersAcknowledged],
      ['Confined Space', 'Workers Completed', s.confinedSpace.workersCompleted],
      ['Confined Space', 'Total Templates', s.confinedSpace.totalTemplates],
      ['Confined Space', 'Completion Rate %', s.confinedSpace.completionRate]
    ] as const : []),
    ...(s.environmental ? [
      ['Environmental', 'Total Cases', s.environmental.totalCases],
      ['Environmental', 'Open', s.environmental.openCases],
      ['Environmental', 'In Progress', s.environmental.inProgressCases],
      ['Environmental', 'Completed', s.environmental.completedCases],
      ['Environmental', 'Closed', s.environmental.closedCases],
      ['Environmental', 'Total Requirements', s.environmental.totalRequirements],
      ['Environmental', 'Open Requirements', s.environmental.openRequirements],
      ['Environmental', 'In Progress Requirements', s.environmental.inProgressRequirements],
      ['Environmental', 'Completed Requirements', s.environmental.completedRequirements],
      ['Environmental', 'Overdue Requirements', s.environmental.overdueRequirements],
      ['Environmental', 'Completion %', s.environmental.completionPercentage]
    ] as const : []),
    ...(s.evacuation ? [
      ['Evacuation', 'Total', s.evacuation.totalEvacuations],
      ['Evacuation', 'Drills', s.evacuation.drills],
      ['Evacuation', 'Actual Emergencies', s.evacuation.actualEmergencies],
      ['Evacuation', 'Completed', s.evacuation.completed],
      ['Evacuation', 'In Progress', s.evacuation.inProgress],
      ['Evacuation', 'Planned', s.evacuation.planned],
      ['Evacuation', 'Avg Time (min)', s.evacuation.averageEvacuationTimeMinutes],
      ['Evacuation', 'Total Injuries', s.evacuation.totalInjuries]
    ] as const : []),
    ...(s.firstAid ? [
      ['First Aid', 'Total Boxes', s.firstAid.totalBoxes],
      ['First Aid', 'Active Boxes', s.firstAid.activeBoxes],
      ['First Aid', 'Total Items', s.firstAid.totalItems],
      ['First Aid', 'Low Stock Items', s.firstAid.lowStockItems],
      ['First Aid', 'Expired Items', s.firstAid.expiredItems],
      ['First Aid', 'Expiring Soon', s.firstAid.expiringSoonItems],
      ['First Aid', 'Total Usages', s.firstAid.totalUsages],
      ['First Aid', 'Employee Usages', s.firstAid.employeeUsages],
      ['First Aid', 'Active Alerts', s.firstAid.activeAlerts],
      ['First Aid', 'Low Stock Alerts', s.firstAid.lowStockAlerts],
      ['First Aid', 'Expired Alerts', s.firstAid.expiredAlerts]
    ] as const : []),
    ...(s.inspection ? [
      ['Inspection', 'Total', s.inspection.totalInspections],
      ['Inspection', 'Open', s.inspection.openInspections],
      ['Inspection', 'In Progress', s.inspection.inProgressInspections],
      ['Inspection', 'Closed', s.inspection.closedInspections],
      ['Inspection', 'Completion Rate %', s.inspection.completionRate],
      ['Inspection', 'Total Findings', s.inspection.totalFindings],
      ['Inspection', 'Open Findings', s.inspection.openFindings],
      ['Inspection', 'In Progress Findings', s.inspection.inProgressFindings],
      ['Inspection', 'Completed Findings', s.inspection.completedFindings],
      ['Inspection', 'Approved Findings', s.inspection.approvedFindings],
      ['Inspection', 'Findings Completion Rate %', s.inspection.findingsCompletionRate],
      ['Inspection', 'Findings Approval Rate %', s.inspection.findingsApprovalRate],
      ['Inspection', 'Compliance Rate %', s.inspection.complianceRate],
      ['Inspection', 'Today', s.inspection.todayInspections],
      ['Inspection', 'This Week', s.inspection.thisWeekInspections],
      ['Inspection', 'This Month', s.inspection.thisMonthInspections]
    ] as const : []),
    ...(s.audit ? [
      ['Audit', 'Total', s.audit.totalAudits],
      ['Audit', 'Open', s.audit.openAudits],
      ['Audit', 'In Progress', s.audit.inProgressAudits],
      ['Audit', 'Completed', s.audit.completedAudits],
      ['Audit', 'Closed', s.audit.closedAudits],
      ['Audit', 'Total Findings', s.audit.totalFindings],
      ['Audit', 'Open Findings', s.audit.openFindings],
      ['Audit', 'In Progress Findings', s.audit.inProgressFindings],
      ['Audit', 'Completed Findings', s.audit.completedFindings],
      ['Audit', 'Approved Findings', s.audit.approvedFindings],
      ['Audit', 'Overdue Findings', s.audit.overdueFindings],
      ['Audit', 'Compliance Rate %', s.audit.complianceRate],
      ['Audit', 'Completion Rate %', s.audit.completionRate],
      ['Audit', 'Closure Rate %', s.audit.closureRate],
      ['Audit', 'Avg Closure Days', s.audit.averageClosureDays],
      ['Audit', 'High Priority Overdue', s.audit.highPriorityOverdue]
    ] as const : []),
    ...(s.observation ? [
      ['Observation', 'Total', s.observation.totalObservations],
      ['Observation', 'New', s.observation.newCount],
      ['Observation', 'In Progress', s.observation.inProgressCount],
      ['Observation', 'Completed', s.observation.completedCount],
      ['Observation', 'Closed', s.observation.closedCount],
      ['Observation', 'Hazards', s.observation.hazardCount],
      ['Observation', 'Incidents', s.observation.incidentCount],
      ['Observation', 'Complaints', s.observation.complaintCount],
      ['Observation', 'Suggestions', s.observation.suggestionCount],
      ['Observation', 'Overdue', s.observation.overdueCount],
      ['Observation', 'Avg Resolution Days', s.observation.averageResolutionDays]
    ] as const : []),
    ...(s.documentLibrary ? [
      ['Document Library', 'Categories', s.documentLibrary.activeCategories],
      ['Document Library', 'Documents', s.documentLibrary.totalDocuments],
      ['Document Library', 'Images', s.documentLibrary.imagesCount],
      ['Document Library', 'Videos', s.documentLibrary.videosCount],
      ['Document Library', 'PDFs', s.documentLibrary.pdfCount],
      ['Document Library', 'Word', s.documentLibrary.wordCount],
      ['Document Library', 'Excel', s.documentLibrary.excelCount],
      ['Document Library', 'Other', s.documentLibrary.otherCount],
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

  // ── Summary & Alerts rows ─────────────────────────────────────────────────────
  const summaryRows: (readonly (string | number | null | undefined)[])[] = [
    ['Alerts', 'Total Overdue Items', overdueTotal],
    ['Alerts', 'High Risks', highRisks],
    ['Alerts', 'Open Audit Findings', openAuditFindings],
    ['Alerts', 'Overdue Audit Findings', overdueAuditFindings],
    ['Alerts', 'Unsafe Observations', unsafeObservations],
    ['Alerts', 'Overdue Environmental Requirements', overdueEnvReqs],
    ['Alerts', 'Damaged + Expired Equipment', damagedEquipment],
    ['Alerts', 'Open Inspection Findings', openInspFindings],
    ['Alerts', 'Has Active Alerts', overdueTotal > 0 || n(s.firstAid?.expiredItems) > 0 || highRisks > 0 || n(s.incident?.openIncidents) > 0 || openAuditFindings > 0 || overdueAuditFindings > 0 || unsafeObservations > 0 || overdueEnvReqs > 0 || damagedEquipment > 0 || openInspFindings > 0 ? 'Yes' : 'No']
  ]

  const summaryGroups = buildGroupsFromFirstCol(summaryRows)

  return [
    // ── Module KPIs (expanded) ─────────────────────────────────────────────────
    {
      name: 'Module KPIs',
      headers: ['Module', 'Metric', 'Value'],
      rows: moduleKpiRows,
      title: 'Module KPI Summary',
      groups: moduleKpiGroups
    },

    // ── Summary & Alerts ────────────────────────────────────────────────────────
    {
      name: 'Summary & Alerts',
      headers: ['Category', 'Metric', 'Value'],
      rows: summaryRows,
      title: 'Summary & Active Alerts',
      groups: summaryGroups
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
        ['Audit Closure Rate', n(s.audit?.closureRate).toFixed(1), 'Audits']
      ],
      title: 'Health Scores Overview'
    },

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
