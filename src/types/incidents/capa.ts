export type CorrectiveAction = {
  id: string
  actionNumber: string
  investigationTaskId: string | null
  incidentNumber?: string
  incidentId?: string | null
  investigationNumber?: string | null
  description: string
  descriptionAr: string
  actionType: number
  actionTypeName: string
  assignedToUserId: string | null
  assignedToUserName: string | null
  assignedToDepartmentId: string | null
  assignedToDepartmentName: string | null
  assignmentType: 'Department' | 'User'
  dueDate: string
  priority: number
  priorityName: string
  priorityColor: string
  status: number
  statusName: string
  statusColor: string
  completedAt: string | null
  completionSignature: string | null
  approvedById: string | null
  approvedByName: string | null
  approvedAt: string | null
  attachments: any[]
  createdAt: string
  updatedAt: string
}

export type CorrectiveActionPagedResponse = {
  items: CorrectiveAction[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}
