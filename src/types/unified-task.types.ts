export interface UnifiedTaskItemDTO {
  taskId: string
  taskNumber: string | null
  title: string
  titleAr?: string
  description?: string | null
  sourceType: number
  sourceTypeNameAr: string
  sourceId: string
  sourceNumber: string
  myRole: string
  assignedToUserId?: string
  assignedToUserName?: string
  assignedToDepartmentId?: string
  assignedToDepartmentName?: string
  dueDate: string | null
  startDate: string | null
  completedAt: string | null
  createdAt: string
  status: number
  statusAr: string
  statusColor: string
  priority: number | null
  location: string | null
  icon: string
  detailsUrl: string
}

export interface UnifiedTaskListResponse {
  items: UnifiedTaskItemDTO[]
  totalCount: number
  pageNumber: number
  pageSize: number
  totalPages: number
  summary: UnifiedTaskSummary
}

export interface UnifiedTaskSummary {
  total: number
  open: number
  inProgress: number
  pending: number
  completed: number
  approved: number
  closed: number
  overdue: number
  rejected: number
  draft: number
}

export interface UnifiedTaskParams {
  userId?: string
  departmentId?: string
  sourceTypes?: number[]
  statuses?: number[]
  dueDateFrom?: string
  dueDateTo?: string
  searchKeyword?: string
  sortBy?: 'DueDate' | 'CreatedAt' | 'Title'
  sortDescending?: boolean
  pageNumber?: number
  pageSize?: number
}
