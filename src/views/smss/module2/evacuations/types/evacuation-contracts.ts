/**
 * Evacuation Sub-Module — DTO Types & Contracts
 *
 * SOURCE OF TRUTH for all frontend types used in the Evacuation sub-module.
 * Must stay aligned with backend contracts (/api/Evacuation).
 *
 * Naming conventions:
 *   DTOs     → match backend responses exactly
 *   Payloads → used for POST/PUT requests
 *   UI Types → derived/computed types for frontend usage
 */

// ─── Enums ────────────────────────────────────────────────────────────────────

export enum EvacuationType {
  Drill = 0, // تدريب
  Actual = 1 // فعلي
}

export enum EvacuationStatus {
  Planned = 0, // 🟡 مخطط
  InProgress = 1, // 🔵 قيد التنفيذ
  Completed = 2, // ✅ مكتمل
  Cancelled = 3 // ⚫ ملغي
}

export const INCIDENT_TASK_STATUS = {
  Draft: 0,
  Open: 1,
  InProgress: 2,
  Pending: 3,
  Completed: 4,
  Approved: 5
} as const

// ─── Supporting DTOs ──────────────────────────────────────────────────────────

export interface ProcedureDto {
  step: string
  stepAr: string
  order: number
}

export interface AssemblyPointDto {
  name: string
  nameAr: string
  location: string | null
}

export interface CommunicationChannelDto {
  channel: string
  channelAr: string
  contact: string | null
}

export interface TeamMemberDto {
  id: string
  memberId: string
  memberName: string
  memberNameAr: string
  roleName: string
  roleNameAr: string
  assignedProcedures: ProcedureDto[]
  proceduresCompleted: boolean
  proceduresCompletedAt: string | null
}

// ─── Core DTOs ────────────────────────────────────────────────────────────────

export interface EvacuationListItemDto {
  id: string
  evacuationNumber: string
  type: number
  typeName: string
  status: number
  statusName: string
  statusColor: string
  isEmergency: boolean
  location: string
  description: string
  triggeredBy: string | null
  triggeredAt: string
  startTime: string | null
  endTime: string | null
  createdAt: string
}

export interface EvacuationAttachmentDto {
  id: string
  evacuationId: string
  fileName: string
  fileUrl: string
  fileType: string | null
  fileSize: number | null
  description: string | null
  uploadedById: string | null
  uploadedByName: string | null
  uploadedAt: string
}

export interface EvacuationCorrectiveActionDto {
  id: string
  evacuationId: string
  description: string
  assignedToUserId: string
  assignedToUserName: string
  assignedToUserNameAr: string | null
  status: number
  statusName?: string | null
  createdAt: string
  completedAt: string | null
}

export interface EvacuationDetailDto {
  id: string
  evacuationNumber: string
  templateId: string | null
  templateName: string | null
  type: number
  typeName: string
  status: number
  statusName: string
  statusColor: string
  isEmergency: boolean
  triggeredBy: string | null
  triggeredAt: string
  startTime: string | null
  endTime: string | null
  location: string
  description: string
  generalProcedures: ProcedureDto[]
  assemblyPoints: AssemblyPointDto[]
  communicationChannels: CommunicationChannelDto[]
  teamMembers: TeamMemberDto[]
  attachments: EvacuationAttachmentDto[]
  correctiveActions: EvacuationCorrectiveActionDto[]
  findings: string | null
  hasInjuries: boolean
  injuryDetails: string | null
  targetTimeMinutes?: number
  actualTimeMinutes: number | null
  createdById: string
  createdByName: string
  createdAt: string
  updatedAt: string | null
}

// ─── Paginated List Response ──────────────────────────────────────────────────

export interface EvacuationListResponse {
  items: EvacuationListItemDto[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

// ─── Request Payloads ─────────────────────────────────────────────────────────

export interface CreateEvacuationPayload {
  type: number
  location: string
  description: string
  scheduledDate: string
  targetTimeMinutes: number
  templateId: string | null
  generalProcedures: ProcedureDto[]
  assemblyPoints: AssemblyPointDto[]
  communicationChannels: CommunicationChannelDto[]
  teamMemberIds: string[]
  teamMemberRoles: string[]
}

export interface UpdateEvacuationPayload {
  id: string
  location: string
  description: string
  scheduledDate: string
  targetTimeMinutes: number
  templateId: string | null
  generalProcedures: ProcedureDto[]
  assemblyPoints: AssemblyPointDto[]
  communicationChannels: CommunicationChannelDto[]
  teamMemberIds: string[]
  teamMemberRoles: string[]
}

/** StartEvacuationPayload is a raw ISO date string */
export type StartEvacuationPayload = string

export interface EndEvacuationPayload {
  evacuationId: string
  endTime: string
  findings: string
  hasInjuries: boolean
  injuryDetails: string
  correctiveAction?: CreateCorrectiveActionPayload | null
}

export interface CreateCorrectiveActionPayload {
  description: string
  assignedToUserId: string
}

/** CancelEvacuationPayload is a raw reason string */
export type CancelEvacuationPayload = string

export interface CompleteTeamMemberParams {
  evacuationId: string
  memberId: string
}

// ─── Team Assignment DTOs ─────────────────────────────────────────────────────

export interface TeamAssignmentDto {
  id: string
  roleName: string
  roleNameAr: string
  userId: string
  userName: string
  isActive: boolean
  priority: number
}

export interface CreateTeamAssignmentPayload {
  roleName: string
  roleNameAr: string
  userId: string
  priority: number
}

export interface PatchTeamAssignmentParams {
  id: string
  isActive: boolean
}

// ─── Statistics DTO ───────────────────────────────────────────────────────────

export interface EvacuationStatisticsDto {
  totalEvacuations: number
  drills: number
  actualEmergencies: number
  completed: number
  inProgress: number
  planned: number
  emergencyTriggered: number
  averageEvacuationTimeMinutes: number
  totalInjuries: number
  evacuationsByEmergencyType: Record<string, number>
  evacuationsByStatus: Record<string, number>
}

// ─── Generate Number Response ─────────────────────────────────────────────────

export interface GenerateEvacuationNumberResponse {
  number: string
}

// ─── Query Params ─────────────────────────────────────────────────────────────

export interface EvacuationListParams {
  page?: number
  pageSize?: number
  status?: number
  type?: number
  from?: string
  to?: string
  search?: string
}

// ─── UI Helper Types ──────────────────────────────────────────────────────────

export interface EvacuationStatusMeta {
  label: string
  color: string
}

export interface EvacuationTypeMeta {
  label: string
}

// ─── Event Contracts ──────────────────────────────────────────────────────────

export interface EvacuationFormEvents {
  onSuccess?: () => void
  onError?: (error: Error) => void
}

// ─── Template DTOs ────────────────────────────────────────────────────────────

export interface EvacuationTemplateRole {
  roleName: string
  roleNameAr: string
  displayOrder: number
  procedures: ProcedureDto[]
}

export interface EvacuationTemplateDto {
  id: string
  name: string
  nameAr: string
  emergencyType: string
  emergencyTypeAr: string
  generalProcedures: ProcedureDto[]
  assemblyPoints: AssemblyPointDto[]
  communicationChannels: CommunicationChannelDto[]
  roles: EvacuationTemplateRole[]
  isActive: boolean
  createdAt: string
}

// ─── Template Payload Types ───────────────────────────────────────────────────

export interface CreateEvacuationTemplatePayload {
  name: string
  nameAr: string
  emergencyType: string
  emergencyTypeAr: string
  generalProcedures: ProcedureDto[]
  assemblyPoints: AssemblyPointDto[]
  communicationChannels: CommunicationChannelDto[]
  roles: EvacuationTemplateRole[]
}

export interface UpdateEvacuationTemplatePayload extends CreateEvacuationTemplatePayload {
  id: string
  isActive: boolean
}

// ─── Template List Response ───────────────────────────────────────────────────

export interface EvacuationTemplateListResponse {
  items: EvacuationTemplateDto[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}
