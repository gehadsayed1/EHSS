import type { ExcelSheet } from '@/components/dashboard/DashboardExcelButton'

import type { RiskStatisticsResponse } from '@/services/riskService'
import type { SPIRecord, SPIType } from '@/types/spi'

// ─── Risk Management ─────────────────────────────────────────────────────────

export function buildRiskStatisticsExcelSheets(
  data: RiskStatisticsResponse | null
): ExcelSheet[] {
  if (!data) return []

  const cardDefs = [
    { label: 'Total Risks', key: 'totalRisks' },
    { label: 'Open Risks', key: 'openRisks' },
    { label: 'In Progress', key: 'inProgressRisks' },
    { label: 'Closed Risks', key: 'closedRisks' },
    { label: 'Total Controls', key: 'totalControls' },
    { label: 'Verified Controls', key: 'verifiedControls' },
    { label: 'Total Hazards', key: 'totalHazards' },
    { label: 'Total JSAs', key: 'totalJSAs' }
  ]

  const summaryRows = cardDefs.map(d => [d.label, String((data as any)[d.key] ?? 0)])

  const statusEntries = data.risksByStatus
    ? Object.entries(data.risksByStatus).map(([k, v]) => [k, String(v)])
    : []
  const levelEntries = data.risksByLevel
    ? Object.entries(data.risksByLevel).map(([k, v]) => [k, String(v)])
    : []
  const deptEntries = data.risksByDepartment
    ? Object.entries(data.risksByDepartment).map(([k, v]) => [k, String(v)])
    : []

  return [
    {
      name: 'Summary',
      headers: ['Metric', 'Value'],
      rows: summaryRows,
      columnWidths: [30, 15]
    },
    {
      name: 'By Status',
      headers: ['Status', 'Count'],
      rows: statusEntries,
      columnWidths: [25, 15]
    },
    {
      name: 'By Level',
      headers: ['Level', 'Count'],
      rows: levelEntries,
      columnWidths: [25, 15]
    },
    {
      name: 'By Department',
      headers: ['Department', 'Count'],
      rows: deptEntries,
      columnWidths: [30, 15]
    }
  ]
}

// ─── Incidents ────────────────────────────────────────────────────────────────

import type { IncidentStatistics } from '@/types/incidents'

export function buildIncidentStatisticsExcelSheets(
  data: IncidentStatistics | null
): ExcelSheet[] {
  if (!data) return []

  const summaryRows: [string, string][] = [
    ['Total Incidents', String(data.totalIncidents)],
    ['Open Incidents', String(data.openIncidents)],
    ['Under Investigation', String(data.underInvestigation)],
    ['Closed Incidents', String(data.closedIncidents)],
    ['Accidents', String(data.accidents)],
    ['Near Misses', String(data.nearMisses)],
    ['Avg Closure Days', String(data.averageClosureDays)],
    ['Total Injuries', String(data.totalInjuries)],
    ['Serious Injuries', String(data.seriousInjuries)],
    ['Fatalities', String(data.fatalities)],
    ['Open Corrective Actions', String(data.correctiveActionsOpen)],
    ['Overdue Tasks', String(data.overdueTasks)]
  ]

  const typeEntries = data.incidentsByType
    ? Object.entries(data.incidentsByType).map(([k, v]) => [k, String(v)])
    : []
  const statusEntries = data.incidentsByStatus
    ? Object.entries(data.incidentsByStatus).map(([k, v]) => [k, String(v)])
    : []
  const causeEntries = data.incidentsByCause
    ? Object.entries(data.incidentsByCause).map(([k, v]) => [k, String(v)])
    : []
  const injuryTypeEntries = data.injuriesByType
    ? Object.entries(data.injuriesByType).map(([k, v]) => [k, String(v)])
    : []

  const sheets: ExcelSheet[] = [
    {
      name: 'Summary',
      headers: ['Metric', 'Value'],
      rows: summaryRows,
      columnWidths: [30, 15]
    }
  ]

  if (typeEntries.length > 0) {
    sheets.push({
      name: 'By Type',
      headers: ['Type', 'Count'],
      rows: typeEntries,
      columnWidths: [25, 15]
    })
  }

  if (statusEntries.length > 0) {
    sheets.push({
      name: 'By Status',
      headers: ['Status', 'Count'],
      rows: statusEntries,
      columnWidths: [25, 15]
    })
  }

  if (causeEntries.length > 0) {
    sheets.push({
      name: 'By Cause',
      headers: ['Cause', 'Count'],
      rows: causeEntries,
      columnWidths: [30, 15]
    })
  }

  if (injuryTypeEntries.length > 0) {
    sheets.push({
      name: 'Injuries',
      headers: ['Injury Type', 'Count'],
      rows: injuryTypeEntries,
      columnWidths: [25, 15]
    })
  }

  return sheets
}

// ─── Inspections ──────────────────────────────────────────────────────────────

import type { InspectionStatsData } from '@/services/operations-safety-services/inspections'

export function buildInspectionStatisticsExcelSheets(
  data: InspectionStatsData | null
): ExcelSheet[] {
  if (!data) return []

  const summaryRows: [string, string][] = [
    ['Total Inspections', String(data.totalInspections)],
    ['Open Inspections', String(data.openInspections)],
    ['In Progress', String(data.inProgressInspections)],
    ['Closed Inspections', String(data.closedInspections)],
    ['Completion Rate', `${data.completionRate}%`],
    ['Total Findings', String(data.totalFindings)],
    ['Open Findings', String(data.openFindings)],
    ['Approved Findings', String(data.approvedFindings)],
    ['Findings Approval Rate', `${data.findingsApprovalRate}%`],
    ['Compliance Rate', `${data.complianceRate}%`],
    ['Today Inspections', String(data.todayInspections)]
  ]

  const severityRows = data.findingsBySeverity
    ? Object.entries(data.findingsBySeverity).map(([k, v]) => [k, String(v)])
    : []

  const sheets: ExcelSheet[] = [
    {
      name: 'Summary',
      headers: ['Metric', 'Value'],
      rows: summaryRows,
      columnWidths: [30, 15]
    }
  ]

  if (severityRows.length > 0) {
    sheets.push({
      name: 'By Severity',
      headers: ['Severity', 'Count'],
      rows: severityRows,
      columnWidths: [20, 15]
    })
  }

  if (data.monthlyStats?.length > 0) {
    sheets.push({
      name: 'Monthly Trends',
      headers: ['Month', 'Total', 'Closed', 'Compliance Rate'],
      rows: data.monthlyStats.map(m => [m.monthName, String(m.total), String(m.closed), `${m.complianceRate}%`]),
      columnWidths: [20, 12, 12, 18]
    })
  }

  if (data.departmentStats?.length > 0) {
    sheets.push({
      name: 'By Department',
      headers: ['Department', 'Inspections', 'Findings', 'Compliance Rate'],
      rows: data.departmentStats.map(d => [d.departmentName, String(d.inspectionsCount), String(d.findingsCount), `${d.complianceRate}%`]),
      columnWidths: [25, 14, 12, 18]
    })
  }

  if (data.topInspectors?.length > 0) {
    sheets.push({
      name: 'Top Inspectors',
      headers: ['Inspector', 'Completed', 'Closed', 'Compliance Rate'],
      rows: data.topInspectors.map(i => [i.inspectorName, String(i.inspectionsCount), String(i.closedCount), `${i.averageComplianceRate}%`]),
      columnWidths: [22, 14, 12, 18]
    })
  }

  return sheets
}

// ─── Audits ───────────────────────────────────────────────────────────────────

import type { AuditStatisticsResponse } from '@/services/operations-safety-services/audits/types'

export function buildAuditStatisticsExcelSheets(
  data: AuditStatisticsResponse | null
): ExcelSheet[] {
  if (!data) return []

  const summaryRows: [string, string][] = [
    ['Total Audits', String(data.totalAudits)],
    ['Open Audits', String(data.openAudits)],
    ['In Progress', String(data.inProgressAudits)],
    ['Closed Audits', String(data.closedAudits)],
    ['Completion Rate', `${data.completionRate}%`],
    ['Closure Rate', `${data.closureRate}%`],
    ['Total Findings', String(data.totalFindings)],
    ['Open Findings', String(data.openFindings)],
    ['Approved Findings', String(data.approvedFindings)],
    ['Average Closure Days', String(data.averageClosureDays)]
  ]

  const sheets: ExcelSheet[] = [
    {
      name: 'Summary',
      headers: ['Metric', 'Value'],
      rows: summaryRows,
      columnWidths: [30, 15]
    }
  ]

  const auditsByStatus = Object.entries(data.auditsByStatus ?? {}).filter(([, v]) => v > 0)
  if (auditsByStatus.length > 0) {
    sheets.push({
      name: 'Audits by Status',
      headers: ['Status', 'Count'],
      rows: auditsByStatus,
      columnWidths: [25, 15]
    })
  }

  const findingsByStatus = Object.entries(data.findingsByStatus ?? {}).filter(([, v]) => v > 0)
  if (findingsByStatus.length > 0) {
    sheets.push({
      name: 'Findings by Status',
      headers: ['Status', 'Count'],
      rows: findingsByStatus,
      columnWidths: [25, 15]
    })
  }

  const findingsByDept = Object.entries(data.findingsByDepartment ?? {}).filter(([, v]) => v > 0)
  if (findingsByDept.length > 0) {
    sheets.push({
      name: 'Findings by Dept',
      headers: ['Department', 'Count'],
      rows: findingsByDept,
      columnWidths: [30, 15]
    })
  }

  return sheets
}

// ─── Environmental ──────────────────────────────────────────────────────────

import type { EnvironmentalStatistics } from '@/server/queries/dashboardStatisticsQueries'

export function buildEnvironmentalStatisticsExcelSheets(
  data: EnvironmentalStatistics | null
): ExcelSheet[] {
  if (!data) return []

  const summaryRows: [string, string][] = [
    ['Total Cases', String(data.totalCases)],
    ['Open Cases', String(data.openCases)],
    ['In Progress Cases', String(data.inProgressCases)],
    ['Completed Cases', String(data.completedCases)],
    ['Closed Cases', String(data.closedCases)],
    ['Total Requirements', String(data.totalRequirements)],
    ['Open Requirements', String(data.openRequirements)],
    ['In Progress Requirements', String(data.inProgressRequirements)],
    ['Completed Requirements', String(data.completedRequirements)],
    ['Approved Requirements', String(data.approvedRequirements)],
    ['Overdue Requirements', String(data.overdueRequirements)],
    ['Completion Rate', `${data.completionPercentage}%`],
    ['Requirements Completion', `${data.requirementsCompletionPercentage}%`]
  ]

  const sheets: ExcelSheet[] = [
    {
      name: 'Summary',
      headers: ['Metric', 'Value'],
      rows: summaryRows,
      columnWidths: [30, 15]
    }
  ]

  const byType = Object.entries(data.casesByType ?? {}).filter(([, v]) => v > 0)
  if (byType.length > 0) {
    sheets.push({
      name: 'Cases by Type',
      headers: ['Type', 'Count'],
      rows: byType,
      columnWidths: [30, 15]
    })
  }

  return sheets
}

// ─── Confined Space ───────────────────────────────────────────────────────────

import type { ConfinedSpaceStatistics } from '@/services/operations-safety-services/confinedSpace'

export function buildConfinedSpaceStatisticsExcelSheets(
  data: ConfinedSpaceStatistics | null
): ExcelSheet[] {
  if (!data) return []

  const summaryRows: [string, string][] = [
    ['Total Permits', String(data.totalPermits)],
    ['Active Permits', String(data.activePermits)],
    ['In Progress', String(data.inProgressPermits)],
    ['Completed Permits', String(data.completedPermits)],
    ['Closed Permits', String(data.closedPermits)],
    ['Completion Rate', `${data.completionRate}%`],
    ['Total Workers', String(data.totalWorkers)],
    ['Workers Acknowledged', String(data.workersAcknowledged)],
    ['Workers Completed', String(data.workersCompleted)]
  ]

  const sheets: ExcelSheet[] = [
    {
      name: 'Summary',
      headers: ['Metric', 'Value'],
      rows: summaryRows,
      columnWidths: [30, 15]
    }
  ]

  const byStatus = Object.entries(data.permitsByStatus ?? {}).filter(([, v]) => v > 0)
  if (byStatus.length > 0) {
    sheets.push({
      name: 'By Status',
      headers: ['Status', 'Count'],
      rows: byStatus,
      columnWidths: [25, 15]
    })
  }

  return sheets
}

// ─── Environmental ────────────────────────────────────────────────────────────


// ─── Equipment ────────────────────────────────────────────────────────────────

import type { EquipmentStatisticsDTO } from '@/types/equipment'

export function buildEquipmentStatisticsExcelSheets(
  data: EquipmentStatisticsDTO | null
): ExcelSheet[] {
  if (!data) return []

  const summaryRows: [string, string][] = [
    ['Total Equipment', String(data.totalEquipments)],
    ['Ready', String(data.readyCount)],
    ['Needs Maintenance', String(data.needsMaintenanceCount)],
    ['Damaged', String(data.damagedCount)],
    ['Expired', String(data.expiredCount)],
    ['Total Types', String(data.totalTypes)],
    ['Total Inspections', String(data.totalInspections)],
    ['Total PPMs', String(data.totalPpms)],
    ['Total Calibrations', String(data.totalCalibrations)],
    ['Expiring Calibrations', String(data.expiringCalibrations)],
    ['Overdue Calibrations', String(data.overdueCalibrations)],
    ['Upcoming PPMs', String(data.upcomingPpms)]
  ]

  const sheets: ExcelSheet[] = [
    {
      name: 'Summary',
      headers: ['Metric', 'Value'],
      rows: summaryRows,
      columnWidths: [30, 15]
    }
  ]

  const byType = Object.entries(data.equipmentByType ?? {}).filter(([, v]) => v > 0)
  if (byType.length > 0) {
    sheets.push({
      name: 'By Type',
      headers: ['Type', 'Count'],
      rows: byType,
      columnWidths: [30, 15]
    })
  }

  const byStatus = Object.entries(data.equipmentByStatus ?? {}).filter(([, v]) => v > 0)
  if (byStatus.length > 0) {
    sheets.push({
      name: 'By Status',
      headers: ['Status', 'Count'],
      rows: byStatus,
      columnWidths: [25, 15]
    })
  }

  return sheets
}

// ─── Evacuation ──────────────────────────────────────────────────────────────

import type { EvacuationStatisticsDto } from '@/views/smss/module2/evacuations/types/evacuation-contracts'

export function buildEvacuationStatisticsExcelSheets(
  data: EvacuationStatisticsDto | null
): ExcelSheet[] {
  if (!data) return []

  const summaryRows: [string, string][] = [
    ['Total Evacuations', String(data.totalEvacuations)],
    ['Drills', String(data.drills)],
    ['Actual Emergencies', String(data.actualEmergencies)],
    ['Completed', String(data.completed)],
    ['In Progress', String(data.inProgress)],
    ['Planned', String(data.planned)],
    ['Emergency Triggered', String(data.emergencyTriggered)],
    ['Total Injuries', String(data.totalInjuries)],
    ['Avg Evacuation Time', `${data.averageEvacuationTimeMinutes.toFixed(1)} min`]
  ]

  const sheets: ExcelSheet[] = [
    {
      name: 'Summary',
      headers: ['Metric', 'Value'],
      rows: summaryRows,
      columnWidths: [30, 15]
    }
  ]

  const byType = Object.entries(data.evacuationsByEmergencyType ?? {}).filter(([, v]) => v > 0)
  if (byType.length > 0) {
    sheets.push({
      name: 'By Emergency Type',
      headers: ['Type', 'Count'],
      rows: byType,
      columnWidths: [30, 15]
    })
  }

  const byStatus = Object.entries(data.evacuationsByStatus ?? {}).filter(([, v]) => v > 0)
  if (byStatus.length > 0) {
    sheets.push({
      name: 'By Status',
      headers: ['Status', 'Count'],
      rows: byStatus,
      columnWidths: [25, 15]
    })
  }

  return sheets
}

// ─── First Aid ────────────────────────────────────────────────────────────────

import type { FirstAidStatistics } from '@/services/firstAidService'

export function buildFirstAidStatisticsExcelSheets(
  data: FirstAidStatistics | null
): ExcelSheet[] {
  if (!data) return []

  const summaryRows: [string, string][] = [
    ['Total Boxes', String(data.totalBoxes)],
    ['Active Boxes', String(data.activeBoxes)],
    ['Inactive Boxes', String(data.inactiveBoxes)],
    ['Total Items', String(data.totalItems)],
    ['Low Stock Items', String(data.lowStockItems)],
    ['Expired Items', String(data.expiredItems)],
    ['Expiring Soon', String(data.expiringSoonItems)],
    ['Total Usages', String(data.totalUsages)],
    ['Employee Usages', String(data.employeeUsages)],
    ['External Usages', String(data.externalUsages)],
    ['Active Alerts', String(data.activeAlerts)]
  ]

  const sheets: ExcelSheet[] = [
    {
      name: 'Summary',
      headers: ['Metric', 'Value'],
      rows: summaryRows,
      columnWidths: [30, 15]
    }
  ]

  const byLocation = Object.entries(data.boxesByLocation ?? {}).filter(([, v]) => v > 0)
  if (byLocation.length > 0) {
    sheets.push({
      name: 'Boxes by Location',
      headers: ['Location', 'Count'],
      rows: byLocation,
      columnWidths: [30, 15]
    })
  }

  const byAlertType = Object.entries(data.alertsByType ?? {}).filter(([, v]) => v > 0)
  if (byAlertType.length > 0) {
    sheets.push({
      name: 'Alerts by Type',
      headers: ['Type', 'Count'],
      rows: byAlertType,
      columnWidths: [25, 15]
    })
  }

  return sheets
}

// ─── Observation ──────────────────────────────────────────────────────────────

import type { ObservationStatistics } from '@/server/queries/dashboardStatisticsQueries'

export function buildObservationStatisticsExcelSheets(
  data: ObservationStatistics | null
): ExcelSheet[] {
  if (!data) return []

  const summaryRows: [string, string][] = [
    ['Total Observations', String(data.totalObservations)],
    ['New', String(data.newCount)],
    ['In Progress', String(data.inProgressCount)],
    ['Completed', String(data.completedCount)],
    ['Closed', String(data.closedCount)],
    ['Rejected', String(data.rejectedCount)],
    ['Overdue', String(data.overdueCount)],
    ['Avg Resolution Days', `${data.averageResolutionDays.toFixed(1)}`],
    ['Hazard', String(data.hazardCount)],
    ['Incident', String(data.incidentCount)],
    ['Complaint', String(data.complaintCount)],
    ['Suggestion', String(data.suggestionCount)],
    ['Question', String(data.questionCount)],
    ['General', String(data.generalCount)]
  ]

  const sheets: ExcelSheet[] = [
    {
      name: 'Summary',
      headers: ['Metric', 'Value'],
      rows: summaryRows,
      columnWidths: [30, 15]
    }
  ]

  const byType = Object.entries(data.observationsByType ?? {}).filter(([, v]) => v > 0)
  if (byType.length > 0) {
    sheets.push({
      name: 'By Type',
      headers: ['Type', 'Count'],
      rows: byType,
      columnWidths: [30, 15]
    })
  }

  const byStatus = Object.entries(data.observationsByStatus ?? {}).filter(([, v]) => v > 0)
  if (byStatus.length > 0) {
    sheets.push({
      name: 'By Status',
      headers: ['Status', 'Count'],
      rows: byStatus,
      columnWidths: [25, 15]
    })
  }

  return sheets
}

// ─── Task ─────────────────────────────────────────────────────────────────────

import type { TaskStatistics } from '@/server/queries/dashboardStatisticsQueries'

export function buildTaskStatisticsExcelSheets(
  data: TaskStatistics | null
): ExcelSheet[] {
  if (!data) return []

  const summaryRows: [string, string][] = [
    ['Total Tasks', String(data.totalTasks)],
    ['In Progress', String(data.inProgressCount)],
    ['Completed', String(data.completedCount)],
    ['Approved', String(data.approvedCount)],
    ['Overdue', String(data.overdueCount)],
    ['Manual', String(data.manualCount)],
    ['Inspection', String(data.inspectionCount)],
    ['Audit', String(data.auditCount)],
    ['Environmental', String(data.environmentalCount)],
    ['Observation', String(data.observationCount)],
    ['Avg Completion Days', `${data.averageCompletionDays.toFixed(1)}`],
    ['Approval Rate', `${data.approvalRate}%`]
  ]

  const sheets: ExcelSheet[] = [
    {
      name: 'Summary',
      headers: ['Metric', 'Value'],
      rows: summaryRows,
      columnWidths: [30, 15]
    }
  ]

  const byStatus = Object.entries(data.tasksByStatus ?? {}).filter(([, v]) => v > 0)
  if (byStatus.length > 0) {
    sheets.push({
      name: 'By Status',
      headers: ['Status', 'Count'],
      rows: byStatus,
      columnWidths: [25, 15]
    })
  }

  const bySource = Object.entries(data.tasksBySource ?? {}).filter(([, v]) => v > 0)
  if (bySource.length > 0) {
    sheets.push({
      name: 'By Source',
      headers: ['Source', 'Count'],
      rows: bySource,
      columnWidths: [30, 15]
    })
  }

  return sheets
}

// ─── Training ─────────────────────────────────────────────────────────────────

import type { TrainingStatisticsUI } from '@/services/trainingService'

export function buildTrainingStatisticsExcelSheets(
  data: TrainingStatisticsUI | null
): ExcelSheet[] {
  if (!data) return []

  const summaryRows: [string, string][] = [
    ['Total Programs', String(data.totalPrograms)],
    ['Active Programs', String(data.activePrograms)],
    ['Total Sessions', String(data.totalSessions)],
    ['Attendance Rate', `${data.attendanceRate}%`],
    ['Total Certificates', String(data.totalCertificates)],
    ['Expiring Certificates', String(data.expiringCertificates)],
    ['Sessions Completed', String(data.sessionsStatus.completed ?? 0)],
    ['Sessions In Progress', String(data.sessionsStatus.inProgress ?? 0)],
    ['Sessions Scheduled', String(data.sessionsStatus.scheduled ?? 0)],
    ['Sessions Cancelled', String(data.sessionsStatus.cancelled ?? 0)],
    ['Attendance Present', String(data.attendance.present ?? 0)],
    ['Attendance Absent', String(data.attendance.absent ?? 0)],
    ['Trainer Rating', `${data.ratings.trainerRating ?? 0}/5`],
    ['Content Rating', `${data.ratings.contentRating ?? 0}/5`],
    ['Satisfaction', `${data.ratings.satisfaction ?? 0}%`]
  ]

  const sheets: ExcelSheet[] = [
    {
      name: 'Summary',
      headers: ['Metric', 'Value'],
      rows: summaryRows,
      columnWidths: [30, 15]
    }
  ]

  const byCategory = data.programsByCategory?.filter(p => p.count > 0)
  if (byCategory && byCategory.length > 0) {
    sheets.push({
      name: 'Programs by Category',
      headers: ['Category', 'Count'],
      rows: byCategory.map(p => [p.category, String(p.count)] ),
      columnWidths: [30, 15]
    })
  }

  const byProgram = data.certificatesByProgram?.filter(c => c.count > 0)
  if (byProgram && byProgram.length > 0) {
    sheets.push({
      name: 'Certificates by Program',
      headers: ['Program', 'Count'],
      rows: byProgram.map(c => [c.programName, String(c.count)] ),
      columnWidths: [35, 15]
    })
  }

  return sheets
}

// ─── Reports ──────────────────────────────────────────────────────────────────

import type { ReportStatistics } from '@/types/reports'

export function buildReportsStatisticsExcelSheets(
  data: ReportStatistics | null
): ExcelSheet[] {
  if (!data) return []

  const summaryRows: [string, string][] = [
    ['Total Reports', String(data.totalReports)],
    ['Generated This Month', String(data.generatedThisMonth ?? 0)],
    ['Scheduled Reports', String(data.scheduledReports ?? 0)],
    ['Total Schedules', String(data.totalSchedules)],
    ['Active Schedules', String(data.activeSchedules)],
    ['Total KPIs', String(data.totalKpis)],
    ['Active KPIs', String(data.activeKpis)]
  ]

  const sheets: ExcelSheet[] = [
    {
      name: 'Summary',
      headers: ['Metric', 'Value'],
      rows: summaryRows,
      columnWidths: [30, 15]
    }
  ]

  const byType = Object.entries(data.reportsByType ?? {}).filter(([, v]) => v > 0)
  if (byType.length > 0) {
    sheets.push({
      name: 'Reports by Type',
      headers: ['Type', 'Count'],
      rows: byType,
      columnWidths: [30, 15]
    })
  }

  const byCategory = Object.entries(data.kpisByCategory ?? {}).filter(([, v]) => v > 0)
  if (byCategory.length > 0) {
    sheets.push({
      name: 'KPIs by Category',
      headers: ['Category', 'Count'],
      rows: byCategory,
      columnWidths: [30, 15]
    })
  }

  return sheets
}

// ─── Document Library ─────────────────────────────────────────────────────────

import type { LibraryStatistics } from '@/types/smss/documentLibraryTypes'

export function buildDocumentLibraryStatisticsExcelSheets(
  data: LibraryStatistics | null
): ExcelSheet[] {
  if (!data) return []

  const summaryRows: [string, string][] = [
    ['Total Categories', String(data.totalCategories)],
    ['Active Categories', String(data.activeCategories)],
    ['Total Documents', String(data.totalDocuments)],
    ['Total Storage', data.totalStorageSizeFormatted],
    ['Total Usages', String(data.totalUsages)],
    ['Images', String(data.imagesCount)],
    ['Videos', String(data.videosCount)],
    ['PDF', String(data.pdfCount)],
    ['Word', String(data.wordCount)],
    ['Excel', String(data.excelCount)],
    ['Other', String(data.otherCount)]
  ]

  return [
    {
      name: 'Summary',
      headers: ['Metric', 'Value'],
      rows: summaryRows,
      columnWidths: [30, 15]
    }
  ]
}

// ─── Audit Logs ───────────────────────────────────────────────────────────────

import type { AuditLogStatistics } from '@/server/queries/dashboardStatisticsQueries'

export function buildAuditLogsStatisticsExcelSheets(
  data: AuditLogStatistics | null
): ExcelSheet[] {
  if (!data) return []

  const summaryRows: [string, string][] = [
    ['Total Logs', String(data.totalLogs)],
    ['Period From', data.periodFrom],
    ['Period To', data.periodTo]
  ]

  const sheets: ExcelSheet[] = [
    {
      name: 'Summary',
      headers: ['Metric', 'Value'],
      rows: summaryRows,
      columnWidths: [25, 20]
    }
  ]

  const stats = data.statistics?.filter(s => s.count > 0)
  if (stats && stats.length > 0) {
    sheets.push({
      name: 'By Action',
      headers: ['Action', 'Total', 'Success', 'Failed'],
      rows: stats.map(s => [
        s.action,
        String(s.count),
        String(s.successCount),
        String(s.failedCount)
      ]),
      columnWidths: [30, 12, 12, 12]
    })
  }

  return sheets
}

// ─── SPI ──────────────────────────────────────────────────────────────────────

export function buildSPIStatisticsExcelSheets(
  records: SPIRecord[]
): ExcelSheet[] {
  if (!records || records.length === 0) return []

  const sheets: ExcelSheet[] = []

  const grouped = new Map<SPIType, SPIRecord[]>()
  for (const record of records) {
    const existing = grouped.get(record.type) || []
    existing.push(record)
    grouped.set(record.type, existing)
  }

  const headers = ['Name', 'Date', 'Value', 'Level', 'Period', 'Department', 'Currency']

  for (const [type, typeRecords] of grouped) {
    const rows = typeRecords.map(r => [
      r.name || '-',
      r.date || '-',
      String(r.value ?? '-'),
      r.level || '-',
      r.period || '-',
      r.department || '-',
      r.currency || '-'
    ])

    sheets.push({
      name: type,
      headers,
      rows,
      columnWidths: [25, 15, 12, 12, 12, 15, 12]
    })
  }

  return sheets
}
