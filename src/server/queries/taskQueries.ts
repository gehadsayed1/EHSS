import { serverFetch, buildQuery } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

const EP = ENDPOINT_PATHS.task

export enum PerformanceRating {
  Excellent = 0,
  VeryGood = 1,
  Good = 2,
  Fair = 3
}

export const PERFORMANCE_RATING_CONFIG: Record<PerformanceRating, { labelEn: string; labelAr: string; stars: string }> = {
  [PerformanceRating.Excellent]: { labelEn: 'Excellent', labelAr: 'ممتاز', stars: '⭐⭐⭐⭐⭐' },
  [PerformanceRating.VeryGood]: { labelEn: 'Very Good', labelAr: 'جيد جداً', stars: '⭐⭐⭐⭐' },
  [PerformanceRating.Good]: { labelEn: 'Good', labelAr: 'جيد', stars: '⭐⭐⭐' },
  [PerformanceRating.Fair]: { labelEn: 'Fair', labelAr: 'مقبول', stars: '⭐⭐' }
}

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
  statusColor: string
  source: number
  sourceName: string
  sourceReferenceId: string | null
  assignmentType: string
  priority: number | null
  dueDate: string | null
  startDate: string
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
  completedBySignature: string | null
  approvedById: string | null
  approvedByName: string | null
  approvedAt: string | null
  approvedBySignature: string | null
  rating: number | null
  ratingName: string | null
  ratingStars: string | null
  ratingNotes: string | null
  daysRemaining: number
  isOverdue: boolean
  attachments: unknown[]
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
  fileUrl: string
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

export interface MyMonthlyRatingDTO {
  id: string
  userId: string
  userName: string
  year: number
  month: number
  completedTasksCount: number
  overdueTasksCount: number
  totalTasksCount: number
  rating: number
  ratingName: string
  stars: string
  calculatedAt: string
}

export interface MyRatingsParams {
  year: number
  month: number
}

export async function fetchMyTasks(): Promise<TaskListItemDTO[]> {
  return serverFetch<TaskListItemDTO[]>(EP.myList, {
    next: { tags: [CACHE_TAGS.tasks] }
  })
}

export async function fetchMyRatings(params: MyRatingsParams): Promise<MyMonthlyRatingDTO | null> {
  const query = buildQuery({ year: params.year, month: params.month })

  try {
    return await serverFetch<MyMonthlyRatingDTO>(`${EP.ratings.myList}${query}`, {
      next: { tags: [CACHE_TAGS.tasks] }
    })
  } catch {
    return null
  }
}
