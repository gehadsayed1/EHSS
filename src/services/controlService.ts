/**
 * controlService.ts
 *
 * Standalone Controls Management service.
 *
 * There is no global GET /Risk/controls/paged endpoint.
 * Strategy: fetch all risks, then fan-out to GET /Risk/risks/{id}/controls
 * in parallel, aggregate, and apply client-side filtering + pagination.
 */

import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ControlItem {
  id: string
  controlNumber?: string
  riskRegisterId: string
  riskNumber?: string
  riskTitle?: string
  controlType: number
  controlTypeName?: string
  description: string
  descriptionAr: string
  responsibleUserId: string
  responsibleUserName: string
  responsibleDepartmentId: string
  responsibleDepartmentName: string
  startDate?: string | null
  dueDate?: string | null
  verificationMethod?: string
  verificationMethodAr?: string
  verificationStatus?: number
  verificationStatusName?: string
  verificationStatusColor?: string
  verifiedBySignature?: string
  verifiedAt?: string | null
  createdAt: string
  updatedAt?: string | null
}

export interface ControlPagedParams {
  Page?: number
  PageSize?: number
  SearchTerm?: string
  controlType?: number | ''
  verificationStatus?: number | ''
  responsibleUserId?: string
  riskRegisterId?: string
  dueDateFrom?: string
  dueDateTo?: string
}

export interface ControlPagedResponse {
  items: ControlItem[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export interface ControlCreatePayload {
  riskRegisterId: string
  controlType: number
  description: string
  descriptionAr?: string
  responsibleUserId?: string
  responsibleDepartmentId?: string
  startDate?: string | null
  dueDate?: string | null
  verificationMethod?: string
  verificationMethodAr?: string
}

export interface ControlUpdatePayload {
  id: string
  description: string
  descriptionAr?: string
  responsibleUserId?: string
  responsibleDepartmentId?: string
  dueDate?: string | null
  verificationMethod?: string
  verificationMethodAr?: string
  /** Used when linking an unlinked control to a risk */
  riskRegisterId?: string
}

// ─── In-memory cache ──────────────────────────────────────────────────────────
// Avoids re-fetching all controls on every filter/page change within a session.

let _cache: ControlItem[] | null = null
let _cacheTs = 0
const CACHE_TTL_MS = 60_000 // 1 minute

const invalidateCache = () => {
  _cache = null
  _cacheTs = 0
}

// ─── Fan-out fetch ────────────────────────────────────────────────────────────

const fetchAllControls = async (): Promise<ControlItem[]> => {
  // Return cache if fresh
  if (_cache && Date.now() - _cacheTs < CACHE_TTL_MS) return _cache

  // 1. Fetch all risks (up to 500 — adjust if needed)
  const risksRes = await axiosInstance.get(ENDPOINT_PATHS.Risk.listing, {
    params: { Page: 1, PageSize: 500 }
  })
  const risks: any[] = risksRes.data?.items ?? risksRes.data ?? []

  if (risks.length === 0) {
    _cache = []
    _cacheTs = Date.now()
    return []
  }

  // 2. Fan-out: fetch controls for all risks in parallel (batched to avoid overwhelming the server)
  const BATCH = 10
  const allControls: ControlItem[] = []

  for (let i = 0; i < risks.length; i += BATCH) {
    const batch = risks.slice(i, i + BATCH)
    const results = await Promise.allSettled(
      batch.map(risk =>
        axiosInstance
          .get(`${ENDPOINT_PATHS.Risk.risks}/${risk.id}/controls`)
          .then(r => ({ risk, controls: r.data ?? [] }))
          .catch(() => ({ risk, controls: [] }))
      )
    )

    for (const result of results) {
      if (result.status === 'fulfilled') {
        const { risk, controls } = result.value
        for (const ctrl of controls) {
          allControls.push({
            ...ctrl,
            riskRegisterId: ctrl.riskRegisterId ?? risk.id,
            riskNumber: ctrl.riskNumber ?? risk.riskNumber,
            riskTitle: ctrl.riskTitle ?? risk.title
          } as ControlItem)
        }
      }
    }
  }

  _cache = allControls
  _cacheTs = Date.now()
  return allControls
}

// ─── HTTP functions ───────────────────────────────────────────────────────────

/**
 * Get all controls with client-side filtering and pagination.
 * Fan-out strategy: fetches per-risk and aggregates.
 */
export const getControls = async (params: ControlPagedParams = {}): Promise<ControlPagedResponse> => {
  let items = await fetchAllControls()

  // ── Filters ──
  if (params.riskRegisterId) {
    items = items.filter(c => c.riskRegisterId === params.riskRegisterId)
  }
  if (params.controlType !== undefined && params.controlType !== '') {
    items = items.filter(c => c.controlType === Number(params.controlType))
  }
  if (params.verificationStatus !== undefined && params.verificationStatus !== '') {
    items = items.filter(c => (c.verificationStatus ?? 0) === Number(params.verificationStatus))
  }
  if (params.responsibleUserId) {
    items = items.filter(c => c.responsibleUserId === params.responsibleUserId)
  }
  if (params.dueDateFrom) {
    const from = new Date(params.dueDateFrom).getTime()
    items = items.filter(c => c.dueDate && new Date(c.dueDate).getTime() >= from)
  }
  if (params.dueDateTo) {
    const to = new Date(params.dueDateTo).getTime()
    items = items.filter(c => c.dueDate && new Date(c.dueDate).getTime() <= to)
  }
  if (params.SearchTerm) {
    const q = params.SearchTerm.toLowerCase()
    items = items.filter(
      c =>
        c.description?.toLowerCase().includes(q) ||
        c.descriptionAr?.toLowerCase().includes(q) ||
        c.controlNumber?.toLowerCase().includes(q) ||
        c.responsibleUserName?.toLowerCase().includes(q) ||
        c.riskTitle?.toLowerCase().includes(q) ||
        c.riskNumber?.toLowerCase().includes(q)
    )
  }

  // ── Pagination ──
  const page = params.Page ?? 1
  const pageSize = params.PageSize ?? 10
  const totalCount = items.length
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))
  const start = (page - 1) * pageSize

  return {
    items: items.slice(start, start + pageSize),
    totalCount,
    page,
    pageSize,
    totalPages,
    hasPreviousPage: page > 1,
    hasNextPage: page < totalPages
  }
}

export const getControlById = async (id: string): Promise<ControlItem> => {
  const response = await axiosInstance.get(`${ENDPOINT_PATHS.Risk.controls}/${id}`)
  return response.data
}

export const createControl = async (payload: ControlCreatePayload): Promise<ControlItem> => {
  const response = await axiosInstance.post(ENDPOINT_PATHS.Risk.controls, payload)
  invalidateCache()
  return response.data
}

export const updateControl = async (id: string, payload: ControlUpdatePayload): Promise<ControlItem> => {
  const response = await axiosInstance.put(`${ENDPOINT_PATHS.Risk.controls}/${id}`, payload)
  invalidateCache()
  return response.data
}

export const deleteControl = async (id: string): Promise<void> => {
  await axiosInstance.delete(`${ENDPOINT_PATHS.Risk.controls}/${id}`)
  invalidateCache()
}

/**
 * Link an unlinked control to a risk register record.
 * Sends a PUT with the existing control data + the new riskRegisterId.
 */
export const linkControlToRisk = async (ctrl: ControlItem, riskId: string): Promise<ControlItem> => {
  const payload: ControlUpdatePayload = {
    id: ctrl.id,
    riskRegisterId: riskId,
    description: ctrl.description,
    descriptionAr: ctrl.descriptionAr || undefined,
    responsibleUserId: ctrl.responsibleUserId || undefined,
    responsibleDepartmentId: ctrl.responsibleDepartmentId || undefined,
    dueDate: ctrl.dueDate ?? null,
    verificationMethod: ctrl.verificationMethod || undefined,
    verificationMethodAr: ctrl.verificationMethodAr || undefined
  }
  const response = await axiosInstance.put(`${ENDPOINT_PATHS.Risk.controls}/${ctrl.id}`, payload)
  invalidateCache()
  return response.data
}
