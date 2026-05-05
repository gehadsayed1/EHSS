/**
 * Reports Module — Server Queries (SSR only)
 *
 * All server-side data fetching for the Reports module.
 * Do NOT import this file in 'use client' components.
 *
 * Every fetch is tagged with CACHE_TAGS.* so Server Actions can bust
 * the cache via updateTag() after mutations.
 */

import { serverFetch, buildQuery } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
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
  KPIParams
} from '@/types/reports'

const R = ENDPOINT_PATHS.reports

// ─── Statistics ───────────────────────────────────────────────────────────────

export async function fetchReportStatistics(): Promise<ReportStatistics> {
  return serverFetch<ReportStatistics>(R.statistics, {
    next: { tags: [CACHE_TAGS.reportStatistics] }
  })
}

// ─── Reports ──────────────────────────────────────────────────────────────────

export async function fetchReports(params: ReportParams = {}): Promise<ReportListResponse> {
  const query = buildQuery({
    Page: params.Page,
    PageSize: params.PageSize,
    type: params.type,
    from: params.from,
    to: params.to,
    SearchTerm: params.SearchTerm
  })

  const raw = await serverFetch<ReportListResponse | ReportListItemDTO[]>(`${R.list}${query}`, {
    next: { tags: [CACHE_TAGS.reports] }
  })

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

// ─── Templates ────────────────────────────────────────────────────────────────

export async function fetchTemplates(params: TemplateParams = {}): Promise<ReportTemplateListResponse> {
  const query = buildQuery({
    Page: params.Page,
    PageSize: params.PageSize,
    SearchTerm: params.SearchTerm,
    isActive: params.isActive
  })

  const raw = await serverFetch<ReportTemplateListResponse | ReportTemplate[]>(`${R.templates.list}${query}`, {
    next: { tags: [CACHE_TAGS.reportTemplates] }
  })

  // Normalize flat array response to paginated shape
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

export async function fetchTemplateById(id: string): Promise<ReportTemplate> {
  return serverFetch<ReportTemplate>(R.templates.byId(id), {
    next: { tags: [CACHE_TAGS.reportTemplateById(id)] }
  })
}

// ─── Schedules ────────────────────────────────────────────────────────────────

export async function fetchSchedules(params: ScheduleParams = {}): Promise<ReportScheduleListResponse> {
  const query = buildQuery({
    Page: params.Page,
    PageSize: params.PageSize,
    SearchTerm: params.SearchTerm,
    status: params.status
  })

  const raw = await serverFetch<ReportScheduleListResponse | ReportSchedule[]>(`${R.schedules.list}${query}`, {
    next: { tags: [CACHE_TAGS.reportSchedules] }
  })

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

export async function fetchScheduleById(id: string): Promise<ReportSchedule> {
  return serverFetch<ReportSchedule>(R.schedules.byId(id), {
    next: { tags: [CACHE_TAGS.reportScheduleById(id)] }
  })
}

// ─── KPIs ─────────────────────────────────────────────────────────────────────

export async function fetchKpis(params: KPIParams = {}): Promise<KPIListResponse> {
  const query = buildQuery({
    Page: params.Page,
    PageSize: params.PageSize,
    SearchTerm: params.SearchTerm,
    isActive: params.isActive,
    category: params.category
  })

  const raw = await serverFetch<KPIListResponse | KPI[]>(`${R.kpis.list}${query}`, {
    next: { tags: [CACHE_TAGS.reportKpis] }
  })

  // Normalize flat array response to paginated shape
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

export async function fetchKpiById(id: string): Promise<KPI> {
  return serverFetch<KPI>(R.kpis.byId(id), {
    next: { tags: [CACHE_TAGS.reportKpiById(id)] }
  })
}
