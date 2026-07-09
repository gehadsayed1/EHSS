import { serverFetch, buildQuery } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

const EP = ENDPOINT_PATHS.observation

export interface ObservationListItemDTO {
  id: string
  observationNumber: string
  type: number
  typeName: string
  typeColor?: string
  location: string
  locationAr: string
  description: string
  descriptionAr: string
  status: number
  statusName: string
  statusColor?: string
  reporterId: string
  reporterName: string
  reporterNameAr: string
  reporterSignature: string | null
  reportedAt?: string
  assignedToUserId: string | null
  assignedToUserName: string | null
  assignedToDepartmentId: string | null
  assignedToDepartmentName: string | null
  assignedToDepartmentNameAr: string | null
  assignmentType?: string
  correctiveAction: string | null
  correctiveActionAr: string | null
  dueDate: string | null
  urgency: number | null
  urgencyName?: string
  actionNote?: string | null
  actionSource?: string
  actionNumber?: string
  reviewerNotes: string | null
  reviewedById: string | null
  reviewedByName: string | null
  reviewedAt?: string | null
  rejectionReason?: string | null
  completionSignature: string | null
  completedById: string | null
  completedByName: string | null
  completedAt: string | null
  closedById: string | null
  closedByName: string | null
  closedAt: string | null
  daysRemaining?: number
  isOverdue?: boolean
  createdById: string
  createdByName: string
  createdByNameAr: string
  createdAt: string
  updatedAt: string | null
}

export interface ObservationListResponse {
  items: ObservationListItemDTO[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export interface ObservationParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  status?: string
  type?: string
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

export async function fetchObservationsPaged(params: ObservationParams = {}): Promise<ObservationListResponse> {
  const query = buildQuery({
    Page: params.Page,
    PageSize: params.PageSize,
    SortBy: params.SortBy,
    SortOrder: params.SortOrder,
    SearchTerm: params.SearchTerm,
    status: params.status,
    type: params.type,
    assignedToId: params.assignedToId,
    from: params.from,
    to: params.to
  })

  return serverFetch<ObservationListResponse>(`${EP.listPaged}${query}`, {
    next: { tags: [CACHE_TAGS.observations] }
  })
}

export async function fetchObservationById(id: string): Promise<ObservationListItemDTO> {
  return serverFetch<ObservationListItemDTO>(EP.detail(id), {
    next: { tags: [CACHE_TAGS.observationById(id)] }
  })
}

export async function fetchMyObservationsPaged(params: ObservationParams = {}): Promise<ObservationListResponse> {
  const query = buildQuery({
    Page: params.Page,
    PageSize: params.PageSize,
    SortBy: params.SortBy,
    SortOrder: params.SortOrder,
    SearchTerm: params.SearchTerm,
    status: params.status
  })

  return serverFetch<ObservationListResponse>(`${EP.myListPaged}${query}`, {
    next: { tags: [CACHE_TAGS.observations] }
  })
}

export async function fetchObservationAttachments(observationId: string): Promise<AttachmentDTO[]> {
  return serverFetch<AttachmentDTO[]>(EP.attachments.list(observationId), {
    next: { tags: [CACHE_TAGS.observationById(observationId)] }
  })
}

export async function generateObservationNumber(): Promise<{ number: string }> {
  return serverFetch<{ number: string }>(EP.generateNumber, {
    next: { revalidate: 0 }
  })
}
