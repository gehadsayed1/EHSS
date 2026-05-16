/**
 * Report Execution Engine — Single Source of Truth for ALL report generation.
 *
 * Rules:
 *   ❌ No direct axios calls for generation in UI components
 *   ❌ No duplicated generation logic
 *   ✅ ALL report generation goes through this engine
 *
 * Decision logic:
 *   1. If apiType is known → generic endpoint (/Reports/generate?type=N)
 *   2. If reportCode maps to a prebuilt endpoint → specific endpoint
 *   3. Otherwise → throw with a clear message
 *
 * Returns a Blob with the correct MIME type reconstructed from the
 * Content-Type response header (arraybuffer approach — PDFs open correctly).
 */

import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import { triggerBlobDownloadAndOpen } from '@/services/reportService'
import { mapReportCodeToApiType } from '@/utils/reportTypeMapper'
import type { AxiosResponse } from 'axios'

// ─── Input / Output types ─────────────────────────────────────────────────────

export interface GenerateReportInput {
  /** Stable taxonomy code (e.g. 'EMP_FULL'). Used for fallback routing. */
  reportCode?: string
  /**
   * Backend enum value. When present, the generic endpoint is used.
   * Resolved automatically from reportCode if not provided.
   */
  apiType?: number
  /** Dynamic parameters (StartDate, EndDate, DepartmentId, etc.) */
  parameters?: Record<string, unknown>
  /** 0 = PDF, 1 = Excel, 2 = CSV */
  format?: number
  /** Optional report title for the generated file */
  title?: string
}

export interface GenerateReportResult {
  blob: Blob
  contentType: string
  /** Suggested file extension derived from Content-Type */
  extension: string
}

// ─── Prebuilt endpoint map ────────────────────────────────────────────────────

/** Maps taxonomy report codes to their dedicated prebuilt endpoints. */
const PREBUILT_ENDPOINT_BY_CODE: Record<string, string> = {
  EMP_FULL: ENDPOINT_PATHS.reports.prebuilt.employeeFull,
  EMP_TRAINING: ENDPOINT_PATHS.reports.prebuilt.employeeTraining,
  EMP_RESPIRATOR: ENDPOINT_PATHS.reports.prebuilt.scbaUsers,
  EMP_DRIVERS: ENDPOINT_PATHS.reports.prebuilt.equipmentDrivers,
  INC_COST: ENDPOINT_PATHS.reports.prebuilt.incidentCost,
  CA_OPEN: ENDPOINT_PATHS.reports.prebuilt.openCorrectiveActions,
  CA_ALL: ENDPOINT_PATHS.reports.prebuilt.correctiveActionsAll,
  INC_FULL: ENDPOINT_PATHS.reports.prebuilt.incidentAnalysis,
  INC_CHEMICAL: ENDPOINT_PATHS.reports.prebuilt.chemicalExposure,
  INC_INJURIES: ENDPOINT_PATHS.reports.prebuilt.injuries,
  INC_DISEASE: ENDPOINT_PATHS.reports.prebuilt.infectiousDiseases,
  INC_INSPECTION: ENDPOINT_PATHS.reports.prebuilt.inspection,
  INC_INVESTIGATION: ENDPOINT_PATHS.reports.prebuilt.investigation,
  INC_WASTE: ENDPOINT_PATHS.reports.prebuilt.wasteManagement,
  INC_TRAINING_RECORDS: ENDPOINT_PATHS.reports.prebuilt.completedTraining,
  CHEM_HAZARD: ENDPOINT_PATHS.reports.prebuilt.riskRegister,
  CHEM_PPE: ENDPOINT_PATHS.reports.prebuilt.ppeInventory,
  CS_PERMITS: ENDPOINT_PATHS.reports.prebuilt.confinedSpacePermits,
  CON_EVAL: ENDPOINT_PATHS.reports.prebuilt.contractorEvaluation,
  CON_PERMITS: ENDPOINT_PATHS.reports.prebuilt.contractorPermits,
  HW_PERMIT: ENDPOINT_PATHS.reports.prebuilt.hotWorkPermits,
  EQ_SAFETY: ENDPOINT_PATHS.reports.prebuilt.equipmentSafety,
  JSA_ANALYSIS: ENDPOINT_PATHS.reports.prebuilt.jsaAnalysis,
  JSA_WORK: ENDPOINT_PATHS.reports.prebuilt.jsaTaskAnalysis,
  LOTO_PROC: ENDPOINT_PATHS.reports.prebuilt.loto,
  PSM_REGISTER: ENDPOINT_PATHS.reports.prebuilt.processSafety,
  BUDGET_EXP: ENDPOINT_PATHS.reports.prebuilt.safetyBudget
}

// ─── Extension resolver ───────────────────────────────────────────────────────

/**
 * Strips charset/boundary suffixes from Content-Type before matching.
 * e.g. "application/pdf; charset=utf-8" → "application/pdf"
 */
function normalizeContentType(raw: string): string {
  return raw.split(';')[0].trim().toLowerCase()
}

function resolveExtension(contentType: string, format?: number): string {
  const ct = normalizeContentType(contentType)

  if (ct.includes('pdf')) return 'pdf'
  if (
    ct.includes('spreadsheetml') ||
    ct.includes('excel') ||
    ct === 'application/vnd.ms-excel' ||
    ct === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  )
    return 'xlsx'
  if (ct.includes('csv') || ct === 'text/csv' || ct === 'text/plain') return 'csv'
  if (ct.includes('zip') || ct.includes('octet-stream')) {
    // Fallback to format enum for binary blobs
    const extMap: Record<number, string> = { 0: 'pdf', 1: 'xlsx', 2: 'csv' }
    return format !== undefined && extMap[format] ? extMap[format] : 'bin'
  }
  // Final fallback to format enum
  const extMap: Record<number, string> = { 0: 'pdf', 1: 'xlsx', 2: 'csv' }
  return format !== undefined && extMap[format] ? extMap[format] : 'file'
}

/**
 * Map format enum → correct MIME type for Blob construction.
 * Used when Content-Type is missing or generic (octet-stream).
 */
function formatToMime(format: number): string {
  switch (format) {
    case 0:
      return 'application/pdf'
    case 1:
      return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    case 2:
      return 'text/csv'
    default:
      return 'application/octet-stream'
  }
}

// ─── Core engine ─────────────────────────────────────────────────────────────

/**
 * Generate a report and return a typed Blob result.
 *
 * Callers should use `triggerDownload()` to initiate the browser download.
 */
export async function generateReport(input: GenerateReportInput): Promise<GenerateReportResult> {
  const { reportCode, parameters = {} } = input
  const format = 2 // CSV is the only supported format

  // Resolve apiType: prefer explicit value, then derive from taxonomy
  const apiType = input.apiType ?? (reportCode ? mapReportCodeToApiType(reportCode) : undefined)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let response: AxiosResponse<any>

  if (reportCode && PREBUILT_ENDPOINT_BY_CODE[reportCode]) {
    // ── CASE 1: Specific prebuilt endpoint — params as query string ────────
    response = await axiosInstance.post(PREBUILT_ENDPOINT_BY_CODE[reportCode], null, {
      params: { ...parameters },
      responseType: 'arraybuffer'
    })
  } else if (apiType !== undefined) {
    // ── CASE 2: Generic endpoint — send as JSON body (API contract) ────────
    const body = {
      type: apiType,
      format,
      title: input.title || undefined,
      ...parameters
    }
    response = await axiosInstance.post(ENDPOINT_PATHS.reports.generate, body, {
      responseType: 'arraybuffer'
    })
  } else {
    throw new Error(
      `[ReportExecutionEngine] Cannot resolve endpoint for reportCode="${reportCode ?? 'undefined'}". ` +
        `Ensure the report has an apiType in REPORT_TAXONOMY or a prebuilt endpoint in PREBUILT_ENDPOINT_BY_CODE.`
    )
  }

  const rawContentType = (response.headers['content-type'] as string | undefined) || 'application/octet-stream'
  const normalizedCt = normalizeContentType(rawContentType)

  // If the server returns a generic binary type, use the format enum to pick the correct MIME
  const isGeneric =
    normalizedCt === 'application/octet-stream' || normalizedCt === 'application/force-download' || normalizedCt === ''

  const effectiveMime = isGeneric ? formatToMime(format ?? 0) : normalizedCt

  // Guard: if the response is actually a JSON error (e.g. 400 with arraybuffer),
  // decode it and throw a readable error instead of creating a corrupt Blob.
  //
  // IMPORTANT: text/csv is a valid file response — never treat it as an error.
  // Only flag text/plain and application/json as potential error bodies.
  const isErrorContentType =
    normalizedCt.includes('json') || normalizedCt === 'text/plain' || normalizedCt === 'text/html'

  if (isErrorContentType) {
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

  const blob = new Blob([response.data as ArrayBuffer], { type: effectiveMime })
  const extension = resolveExtension(effectiveMime, format)

  return { blob, contentType: effectiveMime, extension }
}

/**
 * Generate a report and immediately trigger a browser download.
 * Convenience wrapper around generateReport().
 * The file extension is always derived from the actual response Content-Type.
 */
export async function generateAndDownload(input: GenerateReportInput, filenameWithoutExt?: string): Promise<void> {
  const { blob, extension } = await generateReport(input)
  // Always use the extension resolved from Content-Type — never trust the caller's guess
  const baseName = filenameWithoutExt
    ? filenameWithoutExt.replace(/\.[^.]+$/, '') // strip any extension the caller may have appended
    : (input.reportCode ?? 'report')
  const name = `${baseName}.${extension}`
  triggerBlobDownloadAndOpen(blob, name)
}

/**
 * Decode an arraybuffer error response body into a readable string.
 * When axios uses responseType:'arraybuffer', error.response.data is an ArrayBuffer.
 * This helper extracts the JSON message or raw text from it.
 */
export function decodeArrayBufferError(error: unknown): string {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const axiosError = error as any
    const data = axiosError?.response?.data
    if (data instanceof ArrayBuffer) {
      const text = new TextDecoder().decode(data)
      try {
        const json = JSON.parse(text)
        return json?.message ?? json?.title ?? json?.error ?? text
      } catch {
        return text
      }
    }
    return axiosError?.message ?? String(error)
  } catch {
    return String(error)
  }
}
