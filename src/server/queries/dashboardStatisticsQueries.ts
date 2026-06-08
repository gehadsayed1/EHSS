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

export interface WorkPermitStatistics {
  totalPermits: number
  draftPermits: number
  pendingPermits: number
  approvedPermits: number
  activePermits: number
  completedPermits: number
  closedPermits: number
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
  workPermits: WorkPermitStatistics | null
}

const REVALIDATE = 120
const TAGS = [CACHE_TAGS.statistics]

async function safeFetch<T>(path: string): Promise<T | null> {
  try {
    return await serverFetch<T>(path, {
      next: { revalidate: REVALIDATE, tags: TAGS }
    })
  } catch {
    return null
  }
}

/**
 * Fetches work permit counts by status via /Permits/paged with status filter.
 * Partial failures are tolerated — each status resolves independently.
 */
async function fetchWorkPermitStatistics(): Promise<WorkPermitStatistics | null> {
  // Use the status-filtered paged endpoint — each returns totalCount for that status
  // Status values: 1=Draft, 2=Pending, 3=Approved, 4=InProgress, 5=Completed, 6=Closed
  const [total, draft, pending, approved, active, completed, closed] = await Promise.all([
    safeFetch<{ totalCount: number }>('/Permits/paged?Page=1&PageSize=1'),
    safeFetch<{ totalCount: number }>('/Permits/paged?Page=1&PageSize=1&status=1'),
    safeFetch<{ totalCount: number }>('/Permits/paged?Page=1&PageSize=1&status=2'),
    safeFetch<{ totalCount: number }>('/Permits/paged?Page=1&PageSize=1&status=3'),
    safeFetch<{ totalCount: number }>('/Permits/paged?Page=1&PageSize=1&status=4'),
    safeFetch<{ totalCount: number }>('/Permits/paged?Page=1&PageSize=1&status=5'),
    safeFetch<{ totalCount: number }>('/Permits/paged?Page=1&PageSize=1&status=6')
  ])

  if (!total) return null

  return {
    totalPermits: total.totalCount,
    draftPermits: draft?.totalCount ?? 0,
    pendingPermits: pending?.totalCount ?? 0,
    approvedPermits: approved?.totalCount ?? 0,
    activePermits: active?.totalCount ?? 0,
    completedPermits: completed?.totalCount ?? 0,
    closedPermits: closed?.totalCount ?? 0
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
    workPermits
  ] = await Promise.all([
    safeFetch<RiskStatisticsResponse>('/Risk/statistics'),
    safeFetch<IncidentStatistics>('/Incident/statistics'),
    safeFetch<ConfinedSpaceStatistics>('/ConfinedSpace/statistics'),
    safeFetch<EvacuationStatistics>('/Evacuation/statistics'),
    safeFetch<EquipmentStatistics>('/Equipment/statistics'),
    safeFetch<FirstAidStatistics>('/FirstAid/statistics'),
    safeFetch<EnvironmentalStatistics>('/Environmental/statistics'),
    safeFetch<ObservationStatistics>('/Observation/statistics'),
    safeFetch<AuditLogStatistics>('/AuditLogs/statistics'),
    safeFetch<ReportsStatistics>('/Reports/statistics'),
    safeFetch<TaskStatistics>('/Task/statistics'),
    safeFetch<TrainingStatistics>('/Training/statistics'),
    safeFetch<LibraryStatistics>('/DocumentLibrary/statistics'),
    safeFetch<InspectionStatistics>('/Inspections/statistics'),
    fetchWorkPermitStatistics()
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
    workPermits
  }
}
