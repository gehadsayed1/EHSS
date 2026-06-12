/**
 * Aggregated dashboard statistics query.
 * Fetches all 14 domain statistics in parallel using Promise.allSettled.
 * Partial failures are tolerated — each domain resolves independently.
 * Used exclusively by the executive landing page (SSR only).
 */

import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import type { RiskStatisticsResponse } from '@/services/riskService'
import type { IncidentStatistics } from '@/types/incidents/statistics'
import type { FirstAidStatistics } from '@/services/firstAidService'
import type { TrainingStatistics } from '@/services/trainingService'
import type { LibraryStatistics } from '@/types/smss/documentLibraryTypes'

// ─── Domain Statistics Types ──────────────────────────────────────────────────

export interface ConfinedSpaceStatistics {
  totalPermits: number
  activePermits: number
  approvedPermits: number
  inProgressPermits: number
  completedPermits: number
  closedPermits: number
  totalWorkers: number
  workersAcknowledged: number
  workersCompleted: number
  totalTemplates: number
  activeTemplates: number
  permitsByStatus: Record<string, number>
  completionRate: number
  [key: string]: unknown
}

export interface EvacuationStatistics {
  totalEvacuations: number
  drills: number
  actualEmergencies: number
  completed: number
  inProgress: number
  planned: number
  emergencyTriggered: number
  averageEvacuationTimeMinutes: number
  totalInjuries: number
  evacuationsByEmergencyType: Record<string, number>
  evacuationsByStatus: Record<string, number>
  [key: string]: unknown
}

export interface EquipmentStatistics {
  totalEquipments: number
  readyCount: number
  needsMaintenanceCount: number
  damagedCount: number
  expiredCount: number
  totalTypes: number
  totalInspections: number
  totalPpms: number
  totalCalibrations: number
  expiringCalibrations: number
  overdueCalibrations: number
  upcomingPpms: number
  equipmentByType: Record<string, number>
  equipmentByStatus: Record<string, number>
  [key: string]: unknown
}

export interface EnvironmentalStatistics {
  totalCases: number
  openCases: number
  inProgressCases: number
  completedCases: number
  closedCases: number
  totalRequirements: number
  openRequirements: number
  inProgressRequirements: number
  completedRequirements: number
  approvedRequirements: number
  overdueRequirements: number
  casesByType: Record<string, number>
  completionPercentage: number
  requirementsCompletionPercentage: number
}

export interface ObservationStatistics {
  totalObservations: number
  newCount: number
  inProgressCount: number
  completedCount: number
  closedCount: number
  rejectedCount: number
  hazardCount: number
  incidentCount: number
  complaintCount: number
  suggestionCount: number
  questionCount: number
  generalCount: number
  overdueCount: number
  averageResolutionDays: number
  observationsByType: Record<string, number>
  observationsByStatus: Record<string, number>
  observationsByReporter: Record<string, number>
  [key: string]: unknown
}

export interface AuditLogStatistics {
  totalLogs: number
  periodFrom: string
  periodTo: string
  statistics: Array<{
    action: string
    count: number
    successCount: number
    failedCount: number
  }>
  [key: string]: unknown
}

export interface ReportsStatistics {
  totalReports: number
  reportsByType: Record<string, number>
  totalSchedules: number
  activeSchedules: number
  totalKpis: number
  activeKpis: number
  kpisByCategory: Record<string, number>
  [key: string]: unknown
}

export interface TaskStatistics {
  totalTasks: number
  inProgressCount: number
  completedCount: number
  approvedCount: number
  overdueCount: number
  manualCount: number
  inspectionCount: number
  auditCount: number
  environmentalCount: number
  observationCount: number
  averageCompletionDays: number
  approvalRate: number
  tasksByStatus: Record<string, number>
  tasksBySource: Record<string, number>
  [key: string]: unknown
}

export interface AuditStatistics {
  totalAudits: number
  openAudits: number
  inProgressAudits: number
  pendingAudits: number
  completedAudits: number
  closedAudits: number
  totalFindings: number
  openFindings: number
  inProgressFindings: number
  completedFindings: number
  approvedFindings: number
  rejectedFindings: number
  overdueFindings: number
  complianceRate: number
  completionRate: number
  closureRate: number
  averageClosureDays: number
  highPriorityOverdue: number
  findingsByDepartment: Record<string, number>
  [key: string]: unknown
}

export interface InspectionStatistics {
  totalInspections: number
  openInspections: number
  inProgressInspections: number
  closedInspections: number
  completionRate: number
  totalFindings: number
  openFindings: number
  inProgressFindings: number
  completedFindings: number
  approvedFindings: number
  findingsCompletionRate: number
  findingsApprovalRate: number
  totalResults: number
  compliantResults: number
  nonCompliantResults: number
  complianceRate: number
  todayInspections: number
  thisWeekInspections: number
  thisMonthInspections: number
  [key: string]: unknown
}

// ─── Aggregated Result ────────────────────────────────────────────────────────

export interface AllDashboardStatistics {
  risk: RiskStatisticsResponse | null
  incident: IncidentStatistics | null
  confinedSpace: ConfinedSpaceStatistics | null
  evacuation: EvacuationStatistics | null
  equipment: EquipmentStatistics | null
  firstAid: FirstAidStatistics | null
  environmental: EnvironmentalStatistics | null
  observation: ObservationStatistics | null
  auditLogs: AuditLogStatistics | null
  reports: ReportsStatistics | null
  task: TaskStatistics | null
  training: TrainingStatistics | null
  documentLibrary: LibraryStatistics | null
  inspection: InspectionStatistics | null
  audit: AuditStatistics | null
}

const REVALIDATE = 120

async function safeFetch<T>(path: string, tag: string): Promise<T | null> {
  try {
    return await serverFetch<T>(path, {
      next: { revalidate: REVALIDATE, tags: [tag] }
    })
  } catch {
    return null
  }
}

export async function fetchAllDashboardStatistics(): Promise<AllDashboardStatistics> {
  const [
    risk,
    incident,
    confinedSpace,
    evacuation,
    equipment,
    firstAid,
    environmental,
    observation,
    auditLogs,
    reports,
    task,
    training,
    documentLibrary,
    inspection,
    audit
  ] = await Promise.all([
    safeFetch<RiskStatisticsResponse>('/Risk/statistics', CACHE_TAGS.riskStatistics),
    safeFetch<IncidentStatistics>('/Incident/statistics', CACHE_TAGS.incidentStatistics),
    safeFetch<ConfinedSpaceStatistics>('/ConfinedSpace/statistics', CACHE_TAGS.confinedSpaceStatistics),
    safeFetch<EvacuationStatistics>('/Evacuation/statistics', CACHE_TAGS.evacuationStatistics),
    safeFetch<EquipmentStatistics>('/Equipment/statistics', CACHE_TAGS.equipmentStatistics),
    safeFetch<FirstAidStatistics>('/FirstAid/statistics', CACHE_TAGS.firstAidStatistics),
    safeFetch<EnvironmentalStatistics>('/Environmental/statistics', CACHE_TAGS.environmentalStatistics),
    safeFetch<ObservationStatistics>('/Observation/statistics', CACHE_TAGS.observationStatistics),
    safeFetch<AuditLogStatistics>('/AuditLogs/statistics', CACHE_TAGS.auditLogStatistics),
    safeFetch<ReportsStatistics>('/Reports/statistics', CACHE_TAGS.reportsStatistics),
    safeFetch<TaskStatistics>('/Task/statistics', CACHE_TAGS.taskStatistics),
    safeFetch<TrainingStatistics>('/Training/statistics', CACHE_TAGS.trainingStatistics),
    safeFetch<LibraryStatistics>('/DocumentLibrary/statistics', CACHE_TAGS.documentLibraryStatistics),
    safeFetch<InspectionStatistics>('/Inspections/statistics', CACHE_TAGS.inspectionStatistics),
    safeFetch<{ success: boolean; data: AuditStatistics }>('/Audits/statistics', CACHE_TAGS.auditStatistics).then(r => r?.data ?? null)
  ])

  return {
    risk,
    incident,
    confinedSpace,
    evacuation,
    equipment,
    firstAid,
    environmental,
    observation,
    auditLogs,
    reports,
    task,
    training,
    documentLibrary,
    inspection,
    audit
  }
}
