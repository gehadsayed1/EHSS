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
  name: string
  nameAr: string
  description?: string
  descriptionAr?: string
  auditTypeId: number
  auditTypeName: string
  auditTypeNameAr: string
  departmentId: string
  departmentName: string
  departmentNameAr: string
  auditDate: string
  status: string
  statusName: string
  statusNameAr: string
  statusColor: string
  createdAt: string
  findings?: AuditFindingItemModel[]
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

export interface AuditFinding {
  id: string
  auditId: string
  findingId?: string
  finding: string
  findingAr?: string
  recommendation: string
  recommendationAr?: string
  correctiveAction?: string
  correctiveActionAr?: string
  dueDate?: string
  status: string
  statusName: string
  statusColor: string
  assignedToUserId?: string
  assignedToUserName?: string
  assignedToDepartmentId?: string
  assignedToDepartmentName?: string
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
  findings?: AuditFindingItemModel[]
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
  findings?: AuditFindingItemModel[]
  status: string
}

export interface CreateAuditTemplateModel {
  name: string
  nameAr?: string
  description?: string
  descriptionAr?: string
  auditTypeId: number
  findings?: AuditFindingItemModel[]
}

export interface AuditFindingItemModel {
  id?: string
  finding: string
  findingAr?: string
  recommendation: string
  recommendationAr?: string
}

export interface AuditFindingLookupItem {
  id: string
  finding: string
  findingAr?: string
  recommendation: string
  recommendationAr?: string
}

export interface AuditFindingLookupResponse {
  items: AuditFindingLookupItem[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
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
  description: string
  descriptionAr: string
  auditTypeId: number
  auditTypeName: string
  auditTypeNameAr: string
  isActive: boolean
  createdByName: string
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
  findings?: AuditFindingItemModel[]
}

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
