/**
 * Server-side controls data queries.
 * Used by Server Components only. Do NOT import in 'use client' files.
 *
 * The controls list has no dedicated paged endpoint — it uses a fan-out
 * strategy: fetch all risks, then fetch controls per risk in parallel.
 * This mirrors the client-side controlService.ts logic but runs server-side
 * so the first page render has data without a client fetch.
 */

import { serverFetch, buildQuery } from '@/server/fetchWithAuth'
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
 * Uses the same fan-out strategy as the client-side controlService.
 * Only fetches enough risks to fill the first page — not all 500.
 */
export async function fetchControls(params: ControlPagedParams = {}): Promise<ControlPagedResponse> {
  const pageSize = params.PageSize ?? 10

  // Step 1: fetch risks (limit to first 100 to keep server response fast)
  const riskQuery = buildQuery({ Page: 1, PageSize: 100 })
  const risksRes = await serverFetch<RiskListResponse>(`/Risk/paged${riskQuery}`)
  const risks = risksRes.items ?? []

  if (risks.length === 0) {
    return { items: [], totalCount: 0, page: 1, pageSize, totalPages: 0, hasPreviousPage: false, hasNextPage: false }
  }

  // Step 2: fan-out in parallel (batched to 10 concurrent requests)
  const BATCH = 10
  const allControls: ControlPagedResponse['items'] = []

  for (let i = 0; i < risks.length; i += BATCH) {
    const batch = risks.slice(i, i + BATCH)
    const results = await Promise.allSettled(
      batch.map(risk =>
        serverFetch<RawControl[]>(`/Risk/risks/${risk.id}/controls`)
          .then(controls => ({ risk, controls: controls ?? [] }))
          .catch(() => ({ risk, controls: [] as RawControl[] }))
      )
    )

    for (const result of results) {
      if (result.status === 'fulfilled') {
        const { risk, controls } = result.value
        for (const ctrl of controls) {
          allControls.push({
            ...ctrl,
            riskRegisterId: (ctrl.riskRegisterId as string) ?? risk.id,
            riskNumber: (ctrl.riskNumber as string) ?? risk.riskNumber,
            riskTitle: (ctrl.riskTitle as string) ?? risk.title
          } as ControlPagedResponse['items'][number])
        }
      }
    }
  }

  // Step 3: apply same client-side filters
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

  // Step 4: paginate
  const page = params.Page ?? 1
  const totalCount = filtered.length
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))
  const start = (page - 1) * pageSize

  return {
    items: filtered.slice(start, start + pageSize),
    totalCount,
    page,
    pageSize,
    totalPages,
    hasPreviousPage: page > 1,
    hasNextPage: page < totalPages
  }
}
