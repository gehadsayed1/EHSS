export interface AuditsParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  typeId?: string
  executorId?: string
  status?: string
  from?: string
  to?: string
}

export interface UserType {
  id: string
  fullName: string
  fullNameAr: string
  email?: string
}

export interface AuditListItemDTO {
  id: string
  auditNumber: string
  name?: string
  nameAr?: string
  description?: string
  descriptionAr?: string
  auditTypeId: number
  auditTypeName: string
  auditTypeNameAr?: string
  templateId?: string
  templateName?: string
  templateNameAr?: string
  departmentId?: string
  departmentName?: string
  departmentNameAr?: string
  auditorIds?: string[]
  auditorNames?: string[]
  externalAuditorIds?: string[]
  externalAuditorNames?: string[]
  auditDate: string
  status: string | number
  statusName: string
  statusNameAr?: string
  statusColor?: string
  isAuditorSigned?: boolean
  createdAt: string
  createdByName?: string
  findings?: TemplateFindingItemModel[]
}

export interface AuditListResponse {
  items: AuditListItemDTO[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export interface AuditDataType extends AuditListItemDTO {
  auditors: { id: string; name: string; nameAr: string }[]
  externalAuditors: { id: string; name: string; nameAr: string }[]
  findings: AuditFinding[]
}

/** Runtime audit execution finding (workflow, assignment, approval). POST /Audits/findings */
export interface AuditFinding {
  id: string
  auditId: string

  /** References a predefined template/library finding when selected from template. */
  findingId?: string
  finding: string
  findingAr?: string
  recommendation: string
  recommendationAr?: string
  correctiveAction?: string
  correctiveActionAr?: string
  dueDate?: string
  status: string | number
  statusName: string
  statusNameAr?: string
  statusColor?: string
  assignedToUserId?: string
  assignedToUserName?: string
  assignedToDepartmentId?: string
  assignedToDepartmentName?: string
  note?: string
  noteAr?: string
  attachmentUrl?: string | null
  attachments?: string[]
  result?: string | null
  createdAt?: string

  /** Client-only: template row from audit GET not yet posted as runtime finding. */
  isTemplateSnapshot?: boolean
}

export interface AuditFindingListResponse {
  items: AuditFinding[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
}

// ─── Models ──────────────────────────────────────────────────────────────────

export interface CreateAuditModel {
  name: string
  nameAr: string
  description?: string
  descriptionAr?: string
  auditTypeId: number
  auditDate: string
  departmentId?: string
  auditorIds?: string[]
  findings?: TemplateFindingItemModel[]
}

export interface UpdateAuditModel {
  id: string
  name: string
  nameAr: string
  description?: string
  descriptionAr?: string
  auditTypeId: number
  auditDate: string
  departmentId: string
  auditorIds: string[]
  externalAuditorIds: string[]
  findings?: TemplateFindingItemModel[]
  status: string
}

/** Predefined issue/recommendation inside a template — NOT a runtime workflow finding. */
export interface TemplateFindingItemModel {
  id?: string
  finding: string
  findingAr?: string
  recommendation: string
  recommendationAr?: string
}

/** @deprecated Use TemplateFindingItemModel — kept for backward compatibility. */
export type AuditFindingItemModel = TemplateFindingItemModel

/** Item from the predefined findings library (aggregated from templates). */
export interface TemplateFindingLookupItem {
  id: string
  finding: string
  findingAr?: string
  recommendation: string
  recommendationAr?: string
}

/** @deprecated Use TemplateFindingLookupItem */
export type AuditFindingLookupItem = TemplateFindingLookupItem

export interface TemplateFindingLookupResponse {
  items: TemplateFindingLookupItem[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
}

/** @deprecated Runtime findings use AuditFindingListResponse */
export type AuditFindingLookupResponse = TemplateFindingLookupResponse

export interface CreateAuditTemplateModel {
  name: string
  nameAr?: string
  description?: string
  descriptionAr?: string
  auditTypeId: number

  /** API field name; these are template/predefined findings, not runtime findings. */
  findings?: TemplateFindingItemModel[]
}

export interface UpdateAuditTemplateModel extends CreateAuditTemplateModel {
  id: string
  isActive: boolean
}

export interface AuditType {
  id: number
  name: string
  nameAr?: string
  description?: string
  descriptionAr?: string
  displayOrder: number
  isActive: boolean
}

export interface CreateAuditTypeModel {
  name: string
  nameAr?: string
  description?: string
  descriptionAr?: string
  displayOrder: number
}

export interface UpdateAuditTypeModel extends CreateAuditTypeModel {
  id: number
  isActive: boolean
}

export interface AuditTemplateListItemDTO {
  id: string
  name: string
  nameAr: string
  description: string | null
  descriptionAr: string | null
  auditTypeId: number
  auditTypeName: string
  auditTypeNameAr: string
  findings?: TemplateFindingItemModel[]
  isActive: boolean
  createdByName: string | null
  createdAt: string
}

export interface AuditTemplatesResponse {
  items: AuditTemplateListItemDTO[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
}

export interface AuditTemplateDetailsDTO extends AuditTemplateListItemDTO {
  findings?: TemplateFindingItemModel[]
}

export interface CreateAuditFromTemplateModel {
  templateId: string
  auditDate: string

  /** Present when assigning by department — omit (do not send "") when assigning auditors only. */
  departmentId?: string

  /** Present when assigning by auditors — omit when assigning department only. */
  auditorIds?: string[]
  externalAuditorIds?: string[]
}

/** Create runtime finding — POST /Audits/findings */
export interface CreateAuditFindingModel {
  auditId: string
  findingId?: string
  finding: string
  findingAr?: string
  recommendation: string
  recommendationAr?: string
  correctiveAction?: string
  correctiveActionAr?: string
  dueDate?: string
}

export interface ApproveAuditFindingModel {
  findingId: string
  signature: string
}

export interface RejectAuditFindingModel {
  findingId: string
  reason: string
}

export interface CompleteAuditFindingModel {
  findingId: string
  signature: string
  notes?: string
  notesAr?: string
  attachments?: string[]
}

export interface AuditStatisticsParams {
  from?: string
  to?: string
}

export interface AuditStatisticsResponse {
  totalAudits: number
  openAudits: number
  inProgressAudits: number
  pendingAudits: number
  closedAudits: number
  totalFindings: number
  openFindings: number
  inProgressFindings: number
  completedFindings: number
  approvedFindings: number
  rejectedFindings: number
  overdueFindings: number
  auditsByType: Record<string, number>
  auditsByStatus: Record<string, number>
  findingsByType: Record<string, number>
  findingsByStatus: Record<string, number>
  averageClosureDays: number
  closureRate: number
  overdueRate: number
  completionRate: number
  highPriorityOverdue: number
  findingsByDepartment: Record<string, number>
  findingsByAssignee: Record<string, number>
  monthlyAudits: Record<string, number>
  monthlyFindings: Record<string, number>
  topDepartmentsByFindings: Record<string, number>
  [key: string]: unknown
}

export interface AuditStatisticsApiResponse {
  success: boolean
  data: AuditStatisticsResponse
}
