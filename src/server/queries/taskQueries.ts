import { serverFetch, buildQuery } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

const EP = ENDPOINT_PATHS.task

export interface TaskListItemDTO {
  id: string
  taskNumber: string
  title: string
  titleAr: string
  description: string
  descriptionAr: string
  location: string
  locationAr: string
  status: number
  statusName: string
  source: number
  sourceName: string
  sourceReferenceId: string | null
  priority: number | null
  dueDate: string | null
  assignedToUserId: string | null
  assignedToUserName: string | null
  assignedToDepartmentId: string | null
  assignedToDepartmentName: string | null
  assignedToDepartmentNameAr: string | null
  reviewerNotes: string | null
  reviewedById: string | null
  reviewedByName: string | null
  createdById: string
  createdByName: string
  createdByNameAr: string
  createdAt: string
  updatedAt: string | null
  completedById: string | null
  completedByName: string | null
  completedAt: string | null
  approvedById: string | null
  approvedByName: string | null
  approvedAt: string | null
}

export interface TaskListResponse {
  items: TaskListItemDTO[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export interface TaskParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  status?: string
  source?: string
  assignedToId?: string
  from?: string
  to?: string
}

export interface AttachmentDTO {
  id: string
  fileName: string
  filePath: string
  contentType: string
  fileSize: number
  uploadedById: string
  uploadedByName: string
  createdAt: string
}

export async function fetchTasksPaged(params: TaskParams = {}): Promise<TaskListResponse> {
  const query = buildQuery({
    Page: params.Page,
    PageSize: params.PageSize,
    SortBy: params.SortBy,
    SortOrder: params.SortOrder,
    SearchTerm: params.SearchTerm,
    status: params.status,
    source: params.source,
    assignedToId: params.assignedToId,
    from: params.from,
    to: params.to
  })

  return serverFetch<TaskListResponse>(`${EP.listPaged}${query}`, {
    next: { tags: [CACHE_TAGS.tasks] }
  })
}

export async function fetchTaskById(id: string): Promise<TaskListItemDTO> {
  return serverFetch<TaskListItemDTO>(EP.detail(id), {
    next: { tags: [CACHE_TAGS.taskById(id)] }
  })
}

export async function fetchMyTasksPaged(params: TaskParams = {}): Promise<TaskListResponse> {
  const query = buildQuery({
    Page: params.Page,
    PageSize: params.PageSize,
    SortBy: params.SortBy,
    SortOrder: params.SortOrder,
    SearchTerm: params.SearchTerm,
    status: params.status
  })

  return serverFetch<TaskListResponse>(`${EP.myListPaged}${query}`, {
    next: { tags: [CACHE_TAGS.tasks] }
  })
}

export async function fetchTaskAttachments(taskId: string): Promise<AttachmentDTO[]> {
  return serverFetch<AttachmentDTO[]>(EP.attachments.list(taskId), {
    next: { tags: [CACHE_TAGS.taskById(taskId)] }
  })
}

export async function generateTaskNumber(): Promise<{ number: string }> {
  return serverFetch<{ number: string }>(EP.generateNumber, {
    next: { revalidate: 0 }
  })
}
