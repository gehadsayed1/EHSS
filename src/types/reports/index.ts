/**
 * Reports Module — Domain Types
 *
 * All DTOs, enums, and shared types for the Reports module.
 * Consumed by: reportService.ts, reportQueries.ts, reportActions.ts, and all view components.
 */

import type { ReportCategoryKey } from '@/configs/reportTaxonomy'

// ─── Enums ────────────────────────────────────────────────────────────────────

export enum ReportFormat {
  PDF = 0,
  Excel = 1,
  CSV = 2
}

export enum ReportPeriod {
  Once = 0,
  Daily = 1,
  Weekly = 2,
  Monthly = 3,
  Quarterly = 4,
  Yearly = 5
}

export enum ScheduleStatus {
  Active = 0,
  Paused = 1,
  Completed = 2,
  Failed = 3
}

// ─── Shared pagination response ───────────────────────────────────────────────

export interface PagedResponse<T> {
  items: T[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

// ─── Report ───────────────────────────────────────────────────────────────────

export interface ReportListItemDTO {
  id: string
  reportNumber: string | null
  title: string
  titleAr: string
  type: number
  typeName: string
  format: number
  formatName: string
  startDate: string | null
  endDate: string | null
  fileUrl: string | null
  departmentId: string | null
  departmentName: string | null
  locationId: string | null
  locationName: string | null
  createdAt: string
  createdById: string
  createdByName: string
}

export interface ReportListResponse extends PagedResponse<ReportListItemDTO> {}

export interface ReportParams {
  Page?: number
  PageSize?: number
  type?: number
  from?: string
  to?: string
  SearchTerm?: string
}

export interface CreateReportDto {
  type: number
  title?: string
  titleAr?: string
  startDate: string
  endDate: string
  departmentId?: string
  locationId?: string
  format: number
  parameters?: Record<string, unknown>
}

// ─── Report Statistics ────────────────────────────────────────────────────────

export interface ReportStatistics {
  totalReports: number
  generatedThisMonth: number
  scheduledReports: number
  totalSchedules: number
  activeSchedules: number
  totalKpis: number
  activeKpis: number
  reportsByType: Record<string, number>
  kpisByCategory: Record<string, number>
  [key: string]: unknown
}

// ─── Template ─────────────────────────────────────────────────────────────────

export interface ReportTemplate {
  id: string
  type: number
  typeName: string
  name: string
  nameAr: string
  description: string
  descriptionAr: string
  requiredParameters: string[]
  defaultColumns: string[]
  isActive: boolean
  createdAt: string
}

export interface ReportTemplateListResponse extends PagedResponse<ReportTemplate> {}

export interface TemplateParams {
  Page?: number
  PageSize?: number
  SearchTerm?: string
  isActive?: boolean
}

export interface CreateReportTemplateDto {
  type: number
  name: string
  nameAr: string
  description?: string
  descriptionAr?: string
  requiredParameters?: string[]
  defaultColumns?: string[]
}

export interface UpdateReportTemplateDto extends CreateReportTemplateDto {
  id: string
  isActive: boolean
}

// ─── Schedule ─────────────────────────────────────────────────────────────────

export interface ReportSchedule {
  id: string
  type: number
  typeName: string
  name: string
  nameAr: string
  period: number
  periodName: string
  dayOfMonth: number | null
  dayOfWeek: number | null
  /** "HH:mm:ss" from API */
  sendTime: string
  recipients: string[]
  departmentId: string | null
  departmentName: string | null
  format: number
  formatName: string
  status: number
  statusName: string
  statusColor: string
  lastSentAt: string | null
  nextSendAt: string | null
}

export interface ReportScheduleListResponse extends PagedResponse<ReportSchedule> {}

export interface ScheduleParams {
  Page?: number
  PageSize?: number
  SearchTerm?: string
  status?: number
}

export interface CreateScheduleDto {
  type: number
  name: string
  nameAr: string
  period: number
  /** "HH:mm:ss" — MUST convert from "HH:mm" UI value */
  sendTime: string
  dayOfMonth?: number | null
  dayOfWeek?: number | null
  recipients: string[]
  departmentId?: string | null
  format: number
}

export interface UpdateScheduleDto extends CreateScheduleDto {
  id: string
}

// ─── KPI ──────────────────────────────────────────────────────────────────────

export interface KPI {
  id: string
  code: string
  name: string
  nameAr: string
  description?: string
  descriptionAr?: string
  category: number
  categoryName: string
  /** Optional taxonomy category key for cross-module alignment */
  categoryKey?: ReportCategoryKey
  type: number
  typeName: string
  formula: string
  dataSource: string
  targetValue: string
  unit: string
  isActive: boolean
  displayOrder: number
}

export interface KPIListResponse extends PagedResponse<KPI> {}

export interface KPIParams {
  Page?: number
  PageSize?: number
  SearchTerm?: string
  isActive?: boolean
  category?: number
}

export interface KPIValue {
  date: string
  value: number
  targetValue: number
}

export interface CreateKPIDto {
  code: string
  name: string
  nameAr: string
  description?: string
  descriptionAr?: string
  category: number
  type: number
  formula: string
  dataSource: string
  targetValue: string
  unit: string
  displayOrder?: number
}

export interface UpdateKPIDto extends CreateKPIDto {
  id: string
  isActive: boolean
}

// ─── Prebuilt Reports ─────────────────────────────────────────────────────────

export interface PrebuiltReportParams {
  startDate?: string
  endDate?: string
  departmentId?: string
  locationId?: string
}

export type PrebuiltReportKey =
  | 'employeeFull'
  | 'employeeTraining'
  | 'scbaUsers'
  | 'equipmentDrivers'
  | 'incidentCost'
  | 'openCorrectiveActions'
  | 'correctiveActionsAll'
  | 'incidentAnalysis'
  | 'chemicalExposure'
  | 'injuries'
  | 'infectiousDiseases'
  | 'inspection'
  | 'investigation'
  | 'wasteManagement'
  | 'completedTraining'
  | 'riskRegister'
  | 'ppeInventory'
  | 'confinedSpacePermits'
  | 'contractorEvaluation'
  | 'contractorPermits'
  | 'hotWorkPermits'
  | 'equipmentSafety'
  | 'jsaAnalysis'
  | 'jsaTaskAnalysis'
  | 'loto'
  | 'processSafety'
  | 'safetyBudget'
