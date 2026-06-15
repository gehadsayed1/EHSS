'use server'

import { serverFetch, buildQuery } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import type { UnifiedTaskListResponse, UnifiedTaskParams, UnifiedTaskSummary } from '@/types/unified-task.types'

const EP = ENDPOINT_PATHS.tasks

export async function fetchUnifiedTasks(params: UnifiedTaskParams = {}): Promise<UnifiedTaskListResponse> {
  const query = buildQuery({
    userId: params.userId,
    departmentId: params.departmentId,
    sourceTypes: params.sourceTypes?.join(','),
    statuses: params.statuses?.join(','),
    dueDateFrom: params.dueDateFrom,
    dueDateTo: params.dueDateTo,
    searchKeyword: params.searchKeyword,
    sortBy: params.sortBy ?? 'DueDate',
    sortDescending: params.sortDescending,
    pageNumber: params.pageNumber ?? 1,
    pageSize: params.pageSize ?? 20
  })

  return serverFetch<UnifiedTaskListResponse>(`${EP.list}${query}`, {
    next: { tags: [CACHE_TAGS.unifiedTasks] }
  })
}

export async function fetchUnifiedUserTasks(userId: string, params: UnifiedTaskParams = {}): Promise<UnifiedTaskListResponse> {
  const query = buildQuery({
    sourceTypes: params.sourceTypes?.join(','),
    statuses: params.statuses?.join(','),
    dueDateFrom: params.dueDateFrom,
    dueDateTo: params.dueDateTo,
    searchKeyword: params.searchKeyword,
    sortBy: params.sortBy ?? 'DueDate',
    sortDescending: params.sortDescending,
    pageNumber: params.pageNumber ?? 1,
    pageSize: params.pageSize ?? 20
  })

  return serverFetch<UnifiedTaskListResponse>(`${EP.userList(userId)}${query}`, {
    next: { tags: [CACHE_TAGS.unifiedTasks] }
  })
}

export async function fetchUnifiedDepartmentTasks(departmentId: string, params: UnifiedTaskParams = {}): Promise<UnifiedTaskListResponse> {
  const query = buildQuery({
    sourceTypes: params.sourceTypes?.join(','),
    statuses: params.statuses?.join(','),
    dueDateFrom: params.dueDateFrom,
    dueDateTo: params.dueDateTo,
    searchKeyword: params.searchKeyword,
    sortBy: params.sortBy ?? 'DueDate',
    sortDescending: params.sortDescending,
    pageNumber: params.pageNumber ?? 1,
    pageSize: params.pageSize ?? 20
  })

  return serverFetch<UnifiedTaskListResponse>(`${EP.departmentList(departmentId)}${query}`, {
    next: { tags: [CACHE_TAGS.unifiedTasks] }
  })
}

export async function fetchUnifiedTaskSummary(params: UnifiedTaskParams = {}): Promise<UnifiedTaskSummary> {
  const query = buildQuery({
    userId: params.userId,
    departmentId: params.departmentId,
    sourceTypes: params.sourceTypes?.join(','),
    statuses: params.statuses?.join(','),
    dueDateFrom: params.dueDateFrom,
    dueDateTo: params.dueDateTo,
    searchKeyword: params.searchKeyword
  })

  return serverFetch<UnifiedTaskSummary>(`${EP.summary}${query}`, {
    next: { tags: [CACHE_TAGS.unifiedTasks] }
  })
}
