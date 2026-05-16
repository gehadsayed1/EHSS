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

export async function createReport(dto: CreateReportDto): Promise<ReportListItemDTO> {
  const response = await axiosInstance.post(R.create, dto)
  return response.data
}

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
 * @deprecated Use generateReport() from reportExecutionEngine instead — it has
 * proper arraybuffer handling and Content-Type error detection.
 */
export async function generateReport(dto: CreateReportDto): Promise<Blob> {
  const response = await axiosInstance.post(R.generate, dto, {
    responseType: 'arraybuffer'
  })
  const rawCt = (response.headers['content-type'] as string | undefined) ?? 'application/octet-stream'
  const ct = rawCt.split(';')[0].trim().toLowerCase()
  if (ct.includes('json') || ct === 'text/plain' || ct === 'text/html') {
    const text = new TextDecoder().decode(response.data as ArrayBuffer)
    let msg = text
    try {
      const json = JSON.parse(text)
      msg = json?.message ?? json?.title ?? json?.error ?? text
    } catch {
      /* not JSON */
    }
    throw new Error(msg)
  }
  return new Blob([response.data as ArrayBuffer], { type: ct || 'application/octet-stream' })
}

/**
 * Download an existing report file by ID.
 * Uses arraybuffer so we can inspect Content-Type and detect JSON error responses
 * before creating a Blob — prevents corrupt file downloads on backend errors.
 */
export async function downloadReport(id: string): Promise<Blob> {
  const response = await axiosInstance.get(R.download(id), {
    responseType: 'arraybuffer'
  })

  const rawCt = (response.headers['content-type'] as string | undefined) ?? 'application/octet-stream'
  const ct = rawCt.split(';')[0].trim().toLowerCase()

  // If the server returned a JSON/text error body, decode and throw it.
  // text/csv is a valid file response — never treat it as an error.
  if (ct.includes('json') || ct === 'text/plain' || ct === 'text/html') {
    const text = new TextDecoder().decode(response.data as ArrayBuffer)
    let msg = text
    try {
      const json = JSON.parse(text)
      msg = json?.message ?? json?.title ?? json?.error ?? text
    } catch {
      /* not JSON */
    }
    throw new Error(msg)
  }

  return new Blob([response.data as ArrayBuffer], { type: ct || 'application/octet-stream' })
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
  employeeTraining: R.prebuilt.employeeTraining,
  scbaUsers: R.prebuilt.scbaUsers,
  equipmentDrivers: R.prebuilt.equipmentDrivers,
  incidentCost: R.prebuilt.incidentCost,
  openCorrectiveActions: R.prebuilt.openCorrectiveActions,
  correctiveActionsAll: R.prebuilt.correctiveActionsAll,
  incidentAnalysis: R.prebuilt.incidentAnalysis,
  chemicalExposure: R.prebuilt.chemicalExposure,
  injuries: R.prebuilt.injuries,
  infectiousDiseases: R.prebuilt.infectiousDiseases,
  inspection: R.prebuilt.inspection,
  investigation: R.prebuilt.investigation,
  wasteManagement: R.prebuilt.wasteManagement,
  completedTraining: R.prebuilt.completedTraining,
  riskRegister: R.prebuilt.riskRegister,
  ppeInventory: R.prebuilt.ppeInventory,
  confinedSpacePermits: R.prebuilt.confinedSpacePermits,
  contractorEvaluation: R.prebuilt.contractorEvaluation,
  contractorPermits: R.prebuilt.contractorPermits,
  hotWorkPermits: R.prebuilt.hotWorkPermits,
  equipmentSafety: R.prebuilt.equipmentSafety,
  jsaAnalysis: R.prebuilt.jsaAnalysis,
  jsaTaskAnalysis: R.prebuilt.jsaTaskAnalysis,
  loto: R.prebuilt.loto,
  processSafety: R.prebuilt.processSafety,
  safetyBudget: R.prebuilt.safetyBudget
}

/**
 * Trigger a prebuilt report download.
 * Returns a Blob — caller triggers the browser download.
 */
export async function downloadPrebuiltReport(key: PrebuiltReportKey, params: PrebuiltReportParams = {}): Promise<Blob> {
  const endpoint = PREBUILT_ENDPOINT_MAP[key]
  const response = await axiosInstance.post(endpoint, params, {
    responseType: 'arraybuffer'
  })
  const rawCt = (response.headers['content-type'] as string | undefined) ?? 'application/octet-stream'
  const ct = rawCt.split(';')[0].trim().toLowerCase()
  if (ct.includes('json') || ct === 'text/plain' || ct === 'text/html') {
    const text = new TextDecoder().decode(response.data as ArrayBuffer)
    let msg = text
    try {
      const json = JSON.parse(text)
      msg = json?.message ?? json?.title ?? json?.error ?? text
    } catch {
      /* not JSON */
    }
    throw new Error(msg)
  }
  return new Blob([response.data as ArrayBuffer], { type: ct || 'application/octet-stream' })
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
 * Download a Blob AND open it in a new tab if it's a PDF.
 * Download always happens (for all formats). PDFs additionally open
 * in a new browser tab so users can view/preview them immediately.
 */
export function triggerBlobDownloadAndOpen(blob: Blob, fallbackFilename: string): void {
  triggerBlobDownload(blob, fallbackFilename)

  if (blob.type === 'application/pdf') {
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
    setTimeout(() => URL.revokeObjectURL(url), 30000)
  }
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
