export interface UnifiedTaskItemDTO {
  taskId: string
  title: string
  sourceType: number
  sourceTypeNameAr: string
  sourceId: string
  sourceNumber: string
  myRole: string
  assignedToUserId?: string
  assignedToUserName?: string
  assignedToDepartmentId?: string
  assignedToDepartmentName?: string
  dueDate: string
  createdAt: string
  status: number
  statusAr: string
  statusColor: string
  location: string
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
  completed: number
  overdue: number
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
