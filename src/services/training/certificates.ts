import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import type { PagedResult } from './programs'

export interface TrainingCertificate {
  id: string
  certificateNumber?: string
  employeeId: string
  employeeName?: string
  programId: string
  programName?: string
  sessionId?: string
  issueDate?: string
  expiryDate?: string
  fileUrl?: string
  fileName?: string
  issuedByName?: string
  notes?: string
  createdAt?: string
}

export interface CreateCertificateRequest {
  employeeId: string
  programId: string
  sessionId?: string
  issueDate: string
  expiryDate?: string
  notes?: string
}

export interface UpdateCertificateRequest extends CreateCertificateRequest {
  id: string
}

export type GetCertificatesPagedParams = {
  page?: number
  pageSize?: number
  searchTerm?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
  employeeId?: string
  programId?: string
}

function parseJsonIfString(raw: unknown): unknown {
  if (typeof raw !== 'string') return raw
  let t = raw.trim()
  if (!t) return null
  if (t.charCodeAt(0) === 0xfeff) t = t.slice(1)
  try {
    return JSON.parse(t) as unknown
  } catch {
    return raw
  }
}

/** Strip common API envelopes so we read `{ items, totalCount, ... }`. */
function unwrapPagedPayload(raw: unknown): Record<string, unknown> | null {
  let v = parseJsonIfString(raw)
  if (v == null) return null
  if (Array.isArray(v)) {
    return { items: v }
  }
  if (typeof v !== 'object') return null

  let o = v as Record<string, unknown>

  for (let depth = 0; depth < 4; depth++) {
    if (Array.isArray(o)) {
      return { items: o }
    }

    const hasItemArray =
      Array.isArray(o.items) ||
      Array.isArray(o.Items) ||
      Array.isArray(o.value) ||
      Array.isArray(o.Value) ||
      Array.isArray(o.rows) ||
      Array.isArray(o.Rows) ||
      Array.isArray(o.data) ||
      Array.isArray((o as { $values?: unknown }).$values)

    if (hasItemArray) {
      return o
    }

    const inner =
      (o.data && typeof o.data === 'object' ? o.data : null) ??
      (o.result && typeof o.result === 'object' ? o.result : null) ??
      (o.payload && typeof o.payload === 'object' ? o.payload : null)

    if (inner && inner !== o) {
      o = inner as Record<string, unknown>
      continue
    }

    break
  }

  return o
}

function pickItemsArray(d: Record<string, unknown>): unknown[] {
  const candidates = [
    d.items,
    d.Items,
    d.value,
    d.Value,
    d.rows,
    d.Rows,
    d.data,
    d.Data,
    (d as { $values?: unknown }).$values,
    d.results,
    d.Results
  ]

  for (const c of candidates) {
    if (Array.isArray(c)) {
      return c
    }
  }

  return []
}

function unwrapEntityPayload(raw: unknown): Record<string, unknown> | null {
  const parsed = parseJsonIfString(raw)
  if (!parsed || typeof parsed !== 'object') return null

  let o = parsed as Record<string, unknown>
  for (let depth = 0; depth < 4; depth++) {
    const inner =
      (o.data && typeof o.data === 'object' ? o.data : null) ??
      (o.result && typeof o.result === 'object' ? o.result : null) ??
      (o.payload && typeof o.payload === 'object' ? o.payload : null)
    if (!inner || inner === o) break
    o = inner as Record<string, unknown>
  }

  return o
}

/** Map API row (camelCase or PascalCase) to our TrainingCertificate shape. */
function mapCertificateApiRow(raw: unknown): TrainingCertificate | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  const id = r.id ?? r.Id ?? r.certificateId ?? r.CertificateId
  if (id == null || String(id) === '') return null

  return {
    id: String(id),
    certificateNumber: (r.certificateNumber ?? r.CertificateNumber) as string | undefined,
    employeeId: String(r.employeeId ?? r.EmployeeId ?? ''),
    employeeName: (r.employeeName ?? r.EmployeeName) as string | undefined,
    programId: String(r.programId ?? r.ProgramId ?? ''),
    programName: (r.programName ?? r.ProgramName) as string | undefined,
    sessionId: (r.sessionId ?? r.SessionId) as string | undefined,
    issueDate: (r.issueDate ?? r.IssueDate) as string | undefined,
    expiryDate: (r.expiryDate ?? r.ExpiryDate) as string | undefined,
    fileUrl: (r.fileUrl ?? r.FileUrl) as string | undefined,
    fileName: (r.fileName ?? r.FileName) as string | undefined,
    issuedByName: (r.issuedByName ?? r.IssuedByName) as string | undefined,
    notes: (r.notes ?? r.Notes) as string | undefined,
    createdAt: (r.createdAt ?? r.CreatedAt) as string | undefined
  }
}

function normalizeCertificatesPaged(
  raw: unknown,
  fallback: { page: number; pageSize: number }
): PagedResult<TrainingCertificate> {
  const parsed = parseJsonIfString(raw)

  if (Array.isArray(parsed)) {
    const items = parsed.map(mapCertificateApiRow).filter((x): x is TrainingCertificate => x != null)

    return {
      items,
      totalCount: items.length,
      page: fallback.page,
      pageSize: fallback.pageSize,
      pageCount: Math.max(1, Math.ceil(items.length / Math.max(1, fallback.pageSize)))
    }
  }

  const d = unwrapPagedPayload(parsed)
  if (!d) {
    return {
      items: [],
      totalCount: 0,
      page: fallback.page,
      pageSize: fallback.pageSize,
      pageCount: 0
    }
  }

  const items = pickItemsArray(d).map(mapCertificateApiRow).filter((x): x is TrainingCertificate => x != null)
  const totalCount = Number(d.totalCount ?? d.TotalCount ?? d['@odata.count'] ?? items.length) || 0
  const page = Number(d.page ?? d.Page ?? fallback.page) || fallback.page
  const pageSize = Number(d.pageSize ?? d.PageSize ?? fallback.pageSize) || fallback.pageSize
  const pageCountRaw = d.pageCount ?? d.totalPages ?? d.TotalPages
  const pageCount =
    typeof pageCountRaw === 'number' && pageCountRaw >= 0
      ? pageCountRaw
      : Math.max(0, Math.ceil(totalCount / Math.max(1, pageSize)))

  return { items, totalCount, page, pageSize, pageCount }
}

/** GET /Training/certificates/paged */
export const getCertificatesPaged = async (
  params: GetCertificatesPagedParams
): Promise<PagedResult<TrainingCertificate>> => {
  const page = params.page ?? 1
  const pageSize = params.pageSize ?? 10

  const query: Record<string, string | number> = {
    Page: page,
    PageSize: pageSize
  }

  const st = params.searchTerm?.trim()
  if (st) query.SearchTerm = st
  if (params.sortBy?.trim()) query.SortBy = params.sortBy.trim()
  if (params.sortOrder) query.SortOrder = params.sortOrder

  const eid = params.employeeId?.trim()
  if (eid) query.employeeId = eid

  const pid = params.programId?.trim()
  if (pid) query.programId = pid

  const response = await axiosInstance.get(ENDPOINT_PATHS.training.certificates.paged, {
    params: query
  })

  return normalizeCertificatesPaged(response.data, { page, pageSize })
}

export const getCertificates = async (params?: { employeeId?: string }): Promise<TrainingCertificate[]> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.training.certificates.base, { params })
  const parsed = parseJsonIfString(response.data)
  if (Array.isArray(parsed)) return parsed.map(mapCertificateApiRow).filter((x): x is TrainingCertificate => x != null)
  if (parsed && typeof parsed === 'object') {
    const items = pickItemsArray(parsed as Record<string, unknown>)
    return items.map(mapCertificateApiRow).filter((x): x is TrainingCertificate => x != null)
  }
  return []
}

export const getExpiringCertificates = async (days = 30): Promise<TrainingCertificate[]> => {
  const response = await axiosInstance.get(`${ENDPOINT_PATHS.training.certificates.base}/expiring`, {
    params: { days }
  })
  const parsed = parseJsonIfString(response.data)
  if (Array.isArray(parsed)) return parsed.map(mapCertificateApiRow).filter((x): x is TrainingCertificate => x != null)
  if (parsed && typeof parsed === 'object') {
    const items = pickItemsArray(parsed as Record<string, unknown>)
    return items.map(mapCertificateApiRow).filter((x): x is TrainingCertificate => x != null)
  }
  return []
}

export const getCertificateById = async (id: string): Promise<TrainingCertificate> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.training.certificates.byId(id))
  const o = unwrapEntityPayload(response.data)
  const mapped = mapCertificateApiRow(o)
  if (!mapped) throw new Error('Invalid certificate payload')
  return mapped
}

export const generateCertificateNumber = async (): Promise<string> => {
  const response = await axiosInstance.get(`${ENDPOINT_PATHS.training.certificates.base}/generate-number`)


return typeof response.data === 'string' ? response.data : response.data?.certificateNumber ?? ''
}

export const createCertificate = async (data: CreateCertificateRequest): Promise<TrainingCertificate> => {
  const response = await axiosInstance.post(ENDPOINT_PATHS.training.certificates.base, data)
  const o = unwrapEntityPayload(response.data)
  const mapped = mapCertificateApiRow(o)
  if (!mapped) throw new Error('Invalid certificate payload')
  return mapped
}

export const updateCertificate = async (data: UpdateCertificateRequest): Promise<TrainingCertificate> => {
  const response = await axiosInstance.put(ENDPOINT_PATHS.training.certificates.byId(data.id), {
    employeeId: data.employeeId,
    programId: data.programId,
    sessionId: data.sessionId,
    issueDate: data.issueDate,
    expiryDate: data.expiryDate,
    notes: data.notes
  })
  const o = unwrapEntityPayload(response.data)
  const mapped = mapCertificateApiRow(o)
  if (!mapped) throw new Error('Invalid certificate payload')
  return mapped
}

export const uploadCertificateFile = async (id: string, file: File): Promise<void> => {
  const form = new FormData()

  form.append('file', file)
  await axiosInstance.post(ENDPOINT_PATHS.training.certificates.upload(id), form)
}

export const downloadCertificate = async (id: string): Promise<Blob> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.training.certificates.download(id), {
    responseType: 'blob'
  })


return response.data
}

export const deleteCertificate = async (id: string): Promise<void> => {
  await axiosInstance.delete(ENDPOINT_PATHS.training.certificates.byId(id))
}
