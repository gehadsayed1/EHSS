/**
 * Server-side controls data queries.
 * Used by Server Components only. Do NOT import in 'use client' files.
 *
 * NOTE — Fan-out architecture:
 * There is no dedicated GET /Risk/controls/paged backend endpoint.
 * This query uses a fan-out strategy: fetch all risks, then fetch controls
 * per risk in parallel. This is a known backend API gap.
 * When a dedicated paged endpoint is available, replace this entire function
 * with a single serverFetch call tagged with CACHE_TAGS.controls.
 *
 * next.tags wires each fetch into the cache tag system:
 * - The risk list fetch is tagged with CACHE_TAGS.controls (list-level invalidation)
 * - Per-risk control fetches are tagged with CACHE_TAGS.controlsByRisk(riskId)
 *   so that createRiskControlAction / deleteControlAction bust only the relevant scope.
 */

import { serverFetch, buildQuery } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import type { ControlPagedResponse, ControlPagedParams } from '@/services/controlService'

interface RiskListItem {
  id: string
  riskNumber: string
  title: string
}

interface RiskListResponse {
  items: RiskListItem[]
  totalCount: number
}

interface RawControl {
  id: string
  riskRegisterId?: string
  riskNumber?: string
  riskTitle?: string
  [key: string]: unknown
}

/**
 * Fetch the first page of controls server-side.
 * Tagged with CACHE_TAGS.controls — invalidated by createControlAction, deleteControlAction, verifyControlAction.
 */
export async function fetchControls(params: ControlPagedParams = {}): Promise<ControlPagedResponse> {

  const {
    Page = 1,
    PageSize = 10,
    SearchTerm,
    controlType,
    verificationStatus,
    responsibleUserId,
    responsibleDepartmentId,
    locale = 'en'
  } = params

  const pageSize = PageSize

  // Step 1: fetch risks — tagged so list-level invalidation busts this fetch
  const riskQuery = buildQuery({ Page: 1, PageSize: 100, locale })
  const risksRes = await serverFetch<RiskListResponse>(`/Risk/paged${riskQuery}`, {
    next: { tags: [CACHE_TAGS.controls, CACHE_TAGS.controlsByLocale(locale)] }
  })
  const risks = risksRes.items ?? []

  if (risks.length === 0) {
    return { items: [], totalCount: 0, page: 1, pageSize, totalPages: 0, hasPreviousPage: false, hasNextPage: false }
  }

  // Step 2: fan-out in parallel (batched to 10 concurrent requests)
  // Each per-risk fetch is tagged with controlsByRisk so scoped invalidation works.
  const BATCH = 10
  const allControls: ControlPagedResponse['items'] = []

  for (let i = 0; i < risks.length; i += BATCH) {
    const batch = risks.slice(i, i + BATCH)
    const results = await Promise.allSettled(
      batch.map(risk =>
        serverFetch<RawControl[]>(`/Risk/risks/${risk.id}/controls?locale=${locale}`, {
          next: { tags: [CACHE_TAGS.controls, CACHE_TAGS.controlsByLocale(locale), CACHE_TAGS.controlsByRisk(risk.id), CACHE_TAGS.controlsByRiskAndLocale(risk.id, locale)] }
        })
          .then(controls => ({ risk, controls: controls ?? [] }))
          .catch((err) => {
            console.error(`[SSR] Failed to fetch controls for risk ${risk.id}:`, err)
            return { risk, controls: [] as RawControl[] }
          })
      )
    )

    for (const result of results) {
      if (result.status === 'fulfilled') {
        const { risk, controls } = result.value
        for (const ctrl of controls) {
          const controlItem: ControlPagedResponse['items'][number] = {
            ...ctrl,
            riskRegisterId: (ctrl.riskRegisterId as string) ?? risk.id,
            riskNumber: ctrl.riskNumber ?? risk.riskNumber,
            riskTitle: ctrl.riskTitle ?? risk.title,
            controlType: Number(ctrl.controlType ?? 0),
            description: String(ctrl.description ?? ''),
            descriptionAr: String(ctrl.descriptionAr ?? ''),
            responsibleUserId: String(ctrl.responsibleUserId ?? ''),
            responsibleUserName: String(ctrl.responsibleUserName ?? ''),
            responsibleDepartmentId: String(ctrl.responsibleDepartmentId ?? ''),
            responsibleDepartmentName: String(ctrl.responsibleDepartmentName ?? ''),
            createdAt: String(ctrl.createdAt ?? new Date().toISOString())
          }
          
          allControls.push(controlItem)
        }
      }
    }
  }

  // Step 3: apply filters
  let filtered = [...allControls]

  if (params.SearchTerm) {
    const q = params.SearchTerm.toLowerCase()
    filtered = filtered.filter(
      c =>
        c.description?.toLowerCase().includes(q) ||
        c.descriptionAr?.toLowerCase().includes(q) ||
        c.controlNumber?.toLowerCase().includes(q) ||
        c.responsibleUserName?.toLowerCase().includes(q) ||
        c.riskTitle?.toLowerCase().includes(q) ||
        c.riskNumber?.toLowerCase().includes(q)
    )
  }

  if (params.controlType !== undefined && params.controlType !== '') {
    filtered = filtered.filter(c => c.controlType === Number(params.controlType))
  }

  if (params.verificationStatus !== undefined && params.verificationStatus !== '') {
    filtered = filtered.filter(c => (c.verificationStatus ?? 0) === Number(params.verificationStatus))
  }

  if (params.responsibleUserId) {
    filtered = filtered.filter(c => c.responsibleUserId === params.responsibleUserId)
  }

  if (params.responsibleDepartmentId) {
    filtered = filtered.filter(c => c.responsibleDepartmentId === params.responsibleDepartmentId)
  }

  // Step 4: paginate
  const page = params.Page ?? 1
  const totalCount = filtered.length
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))
  const start = (page - 1) * pageSize

  const result: ControlPagedResponse = {
    items: filtered.slice(start, start + pageSize),
    totalCount,
    page,
    pageSize,
    totalPages,
    hasPreviousPage: page > 1,
    hasNextPage: page < totalPages
  }

  return result
}
