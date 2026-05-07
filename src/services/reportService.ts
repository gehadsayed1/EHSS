/**
 * Reports Module — Client Service (CSR only)
 *
 * All READ operations for the Reports module using axiosInstance.
 * Mutations go through Server Actions in src/server/actions/reportActions.ts.
 *
 * File downloads use responseType: 'blob' — callers must handle the Blob.
 */

import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import type {
  ReportListResponse,
  ReportListItemDTO,
  ReportParams,
  ReportStatistics,
  ReportTemplate,
  ReportTemplateListResponse,
  TemplateParams,
  ReportSchedule,
  ReportScheduleListResponse,
  ScheduleParams,
  KPI,
  KPIListResponse,
  KPIParams,
  KPIValue,
  CreateReportDto,
  PrebuiltReportKey,
  PrebuiltReportParams
} from '@/types/reports'

const R = ENDPOINT_PATHS.reports

// ─── Reports ──────────────────────────────────────────────────────────────────

export async function getReports(params: ReportParams = {}): Promise<ReportListResponse> {
  const response = await axiosInstance.get(R.list, { params })
  const raw = response.data

  if (Array.isArray(raw)) {
    return {
      items: raw,
      totalCount: raw.length,
      page: 1,
      pageSize: raw.length,
      totalPages: 1,
      hasPreviousPage: false,
      hasNextPage: false
    }
  }

  return raw
}

export async function getReportById(id: string): Promise<ReportListItemDTO> {
  const response = await axiosInstance.get(R.byId(id))
  return response.data
}

export async function getReportStatistics(): Promise<ReportStatistics> {
  const response = await axiosInstance.get(R.statistics)
  return response.data
}

/**
 * Generate a report and download the resulting file as a Blob.
 * Caller is responsible for triggering the browser download.
 */
export async function generateReport(dto: CreateReportDto): Promise<Blob> {
  const response = await axiosInstance.post(R.generate, dto, {
    responseType: 'blob'
  })
  return response.data as Blob
}

/**
 * Download an existing report file by ID.
 */
export async function downloadReport(id: string): Promise<Blob> {
  const response = await axiosInstance.get(R.download(id), {
    responseType: 'blob'
  })
  return response.data as Blob
}

// ─── Templates ────────────────────────────────────────────────────────────────

export async function getTemplates(params: TemplateParams = {}): Promise<ReportTemplateListResponse> {
  const response = await axiosInstance.get(R.templates.list, { params })
  const raw = response.data

  // API returns either a flat array or a paginated { items, totalCount, ... } object
  if (Array.isArray(raw)) {
    return {
      items: raw,
      totalCount: raw.length,
      page: 1,
      pageSize: raw.length,
      totalPages: 1,
      hasPreviousPage: false,
      hasNextPage: false
    }
  }

  return raw
}

export async function getTemplateById(id: string): Promise<ReportTemplate> {
  const response = await axiosInstance.get(R.templates.byId(id))
  return response.data
}

// ─── Schedules ────────────────────────────────────────────────────────────────

export async function getSchedules(params: ScheduleParams = {}): Promise<ReportScheduleListResponse> {
  const response = await axiosInstance.get(R.schedules.list, { params })
  const raw = response.data

  if (Array.isArray(raw)) {
    return {
      items: raw,
      totalCount: raw.length,
      page: 1,
      pageSize: raw.length,
      totalPages: 1,
      hasPreviousPage: false,
      hasNextPage: false
    }
  }

  return raw
}

export async function getScheduleById(id: string): Promise<ReportSchedule> {
  const response = await axiosInstance.get(R.schedules.byId(id))
  return response.data
}

// ─── KPIs ─────────────────────────────────────────────────────────────────────

export async function getKpis(params: KPIParams = {}): Promise<KPIListResponse> {
  const response = await axiosInstance.get(R.kpis.list, { params })
  const raw = response.data

  // API returns either a flat array or a paginated { items, totalCount, ... } object
  if (Array.isArray(raw)) {
    return {
      items: raw,
      totalCount: raw.length,
      page: 1,
      pageSize: raw.length,
      totalPages: 1,
      hasPreviousPage: false,
      hasNextPage: false
    }
  }

  return raw
}

export async function getKpiById(id: string): Promise<KPI> {
  const response = await axiosInstance.get(R.kpis.byId(id))
  return response.data
}

export async function getKpiValues(id: string): Promise<KPIValue[]> {
  const response = await axiosInstance.get(R.kpis.values(id))
  return response.data
}

// ─── Prebuilt Reports ─────────────────────────────────────────────────────────

const PREBUILT_ENDPOINT_MAP: Record<PrebuiltReportKey, string> = {
  employeeFull: R.prebuilt.employeeFull,
  equipmentDrivers: R.prebuilt.equipmentDrivers,
  openCorrectiveActions: R.prebuilt.openCorrectiveActions,
  incidentAnalysis: R.prebuilt.incidentAnalysis,
  completedTraining: R.prebuilt.completedTraining,
  safetyBudget: R.prebuilt.safetyBudget
}

/**
 * Trigger a prebuilt report download.
 * Returns a Blob — caller triggers the browser download.
 */
export async function downloadPrebuiltReport(key: PrebuiltReportKey, params: PrebuiltReportParams = {}): Promise<Blob> {
  const endpoint = PREBUILT_ENDPOINT_MAP[key]
  const response = await axiosInstance.post(endpoint, params, {
    responseType: 'blob'
  })
  return response.data as Blob
}

// ─── Utility ──────────────────────────────────────────────────────────────────

/**
 * Trigger a browser file download from a Blob.
 * Infers filename from Content-Disposition header when available.
 */
export function triggerBlobDownload(blob: Blob, fallbackFilename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fallbackFilename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

/**
 * Convert "HH:mm" (UI) to "HH:mm:ss" (API).
 * The backend rejects TimeSpan objects — always send a plain string.
 */
export function toApiTime(uiTime: string): string {
  if (!uiTime) return '00:00:00'
  return uiTime.length === 5 ? `${uiTime}:00` : uiTime
}

/**
 * Convert "HH:mm:ss" (API) to "HH:mm" (UI).
 */
export function toUiTime(apiTime: string): string {
  if (!apiTime) return '00:00'
  return apiTime.substring(0, 5)
}
