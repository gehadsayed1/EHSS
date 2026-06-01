import { serverFetch, buildQuery } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import type {
  WorkPermitListResponse,
  WorkPermitDetail,
  WorkPermitTemplate,
  WorkPermitParams,
  WorkPermitTemplatesParams,
  WorkPermitTemplatesResponse,
  WorkPermitType,
  PermitWorker,
  PermitRequirement
} from '@/services/operations-safety-services/workPermits'

const EP = ENDPOINT_PATHS.operationsSafety.workPermits

export type {
  WorkPermitListResponse,
  WorkPermitDetail,
  WorkPermitTemplate,
  WorkPermitParams,
  WorkPermitTemplatesParams
}

export async function fetchWorkPermits(params: WorkPermitParams = {}): Promise<WorkPermitListResponse> {
  const query = buildQuery({
    Page: params.Page,
    PageSize: params.PageSize,
    SortBy: params.SortBy,
    SortOrder: params.SortOrder,
    SearchTerm: params.SearchTerm,
    status: params.status,
    executorId: params.executorId,
    from: params.from,
    to: params.to
  })

  return serverFetch<WorkPermitListResponse>(`${EP.permits.list}${query}`, {
    next: { tags: [CACHE_TAGS.workPermits] }
  })
}

export async function fetchWorkPermitById(id: string): Promise<WorkPermitDetail> {
  return serverFetch<WorkPermitDetail>(EP.permits.detail(id), {
    next: { tags: [CACHE_TAGS.workPermitById(id)] }
  })
}

export async function fetchWorkPermitTemplates(): Promise<WorkPermitTemplate[]> {
  return serverFetch<WorkPermitTemplate[]>(EP.templates.list, {
    next: { tags: [CACHE_TAGS.workPermitTemplates] }
  })
}

export async function fetchWorkPermitTemplatesPaged(params: WorkPermitTemplatesParams = {}): Promise<WorkPermitTemplatesResponse> {
  const query = buildQuery(params as Record<string, string | number | boolean | undefined | null>)
  const raw = await serverFetch<WorkPermitTemplatesResponse | WorkPermitTemplate[]>(`${EP.templates.listPaged}${query}`, {
    next: { tags: [CACHE_TAGS.workPermitTemplates] }
  })
  if (Array.isArray(raw)) {
    return { items: raw, totalCount: raw.length, page: 1, pageSize: raw.length || 10, totalPages: 1, hasPreviousPage: false, hasNextPage: false }
  }
  return raw
}

export async function fetchWorkPermitTemplateById(id: string): Promise<WorkPermitTemplate> {
  return serverFetch<WorkPermitTemplate>(EP.templates.detail(id), {
    next: { tags: [CACHE_TAGS.workPermitTemplates] }
  })
}

export async function fetchWorkPermitTypes(): Promise<WorkPermitType[]> {
  return serverFetch<WorkPermitType[]>(EP.types.list, {
    next: { tags: [CACHE_TAGS.workPermitTypes] }
  })
}

export async function fetchPermitWorkers(permitId: string): Promise<PermitWorker[]> {
  return serverFetch<PermitWorker[]>(EP.workers.list(permitId), {
    next: { tags: [CACHE_TAGS.workPermitById(permitId)] }
  })
}

export async function fetchPermitRequirements(permitId: string): Promise<PermitRequirement[]> {
  return serverFetch<PermitRequirement[]>(EP.requirements.list(permitId), {
    next: { tags: [CACHE_TAGS.workPermitById(permitId)] }
  })
}
