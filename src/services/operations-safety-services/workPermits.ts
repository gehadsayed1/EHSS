import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import axiosInstance from '@/libs/axios'

// ── Permit Status Enum ──────────────────────────────────────────────────────

export enum WorkPermitStatus {
  Draft = 1,
  Pending = 2,
  Approved = 3,
  InProgress = 4,
  Completed = 5,
  Closed = 6
}

export const WORK_PERMIT_STATUS_CONFIG: Record<number, { label: string; labelAr: string; color: string }> = {
  [WorkPermitStatus.Draft]: { label: 'Draft', labelAr: 'مسودة', color: '#FFD600' },
  [WorkPermitStatus.Pending]: { label: 'Pending', labelAr: 'قيد المراجعة', color: '#FF8C00' },
  [WorkPermitStatus.Approved]: { label: 'Approved', labelAr: 'معتمد', color: '#56CA00' },
  [WorkPermitStatus.InProgress]: { label: 'In Progress', labelAr: 'قيد التنفيذ', color: '#16B1FF' },
  [WorkPermitStatus.Completed]: { label: 'Completed', labelAr: 'مكتمل', color: '#00BFA6' },
  [WorkPermitStatus.Closed]: { label: 'Closed', labelAr: 'مغلق', color: '#8A8D93' }
}

// ── Common Types ────────────────────────────────────────────────────────────

export interface WorkPermitType {
  id: number
  name: string
  nameAr: string
  description: string | null
  descriptionAr: string | null
  displayOrder: number
  isActive: boolean
}

export interface WorkPermitTypesParams {
  Page?: number
  PageSize?: number
  SearchTerm?: string
  isActive?: boolean
}

export interface WorkPermitTypesResponse {
  items: WorkPermitType[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export interface RequirementModel {
  category?: string | null
  categoryAr?: string | null
  name?: string | null
  nameAr?: string | null
  displayOrder?: number
}

export interface WorkPermitTemplate {
  id: string
  name: string
  nameAr: string
  description: string | null
  descriptionAr: string | null
  permitTypes: WorkPermitType[]
  formData: unknown | null
  requirements: RequirementModel[]
  isActive: boolean
  createdByName: string | null
  createdAt: string
}

export interface WorkPermitTemplatesParams {
  Page?: number
  PageSize?: number
  SearchTerm?: string
  isActive?: boolean
}

export interface WorkPermitTemplatesResponse {
  items: WorkPermitTemplate[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

// ── Permit Types ────────────────────────────────────────────────────────────

export interface PermitWorker {
  id: string
  workerId: string
  workerName: string
  isAcknowledged: boolean
  acknowledgmentSignature: string | null
  acknowledgedAt: string | null
}

export interface PermitRequirement {
  id: string
  category: string
  categoryAr: string
  name: string
  nameAr: string
  displayOrder: number
  isChecked: boolean
  note: string | null
}

export interface PermitSignature {
  signedBy: string
  signedByName: string | null
  signedByNameAr: string | null
  signature: string
  signedAt: string
}

export interface WorkPermitListItem {
  id: string
  permitNumber: string
  templateId?: string
  templateName: string
  templateNameAr?: string
  issueDate?: string
  startTime: string
  endTime: string
  location: string | null
  locationAr: string | null
  siteId?: string | null
  departmentId?: string | null
  executorId?: string | null
  executorName: string | null
  executorNameAr?: string | null
  safetySupervisorId?: string | null
  safetySupervisorName?: string | null
  requestedByDeptHeadId?: string | null
  requestedByDeptHeadName?: string | null
  requestedByGroupSupervisorId?: string | null
  requestedByGroupSupervisorName?: string | null
  workers?: PermitWorker[]
  formData?: unknown | null
  requirements?: PermitRequirement[]
  isDeptHeadSigned?: boolean
  deptHeadSignedAt?: string | null
  deptHeadSignature?: string | null
  isGroupSupervisorSigned?: boolean
  groupSupervisorSignedAt?: string | null
  groupSupervisorSignature?: string | null
  isSafetySupervisorSigned?: boolean
  safetySupervisorSignedAt?: string | null
  safetySupervisorSignature?: string | null
  isExecutorCompleted?: boolean
  executorCompletedAt?: string | null
  executorCompletionSignature?: string | null
  isSafetyManagerClosed?: boolean
  safetyManagerClosedAt?: string | null
  safetyManagerSignature?: string | null
  status: number
  statusName: string
  statusNameAr: string
  statusColor?: string
  createdByName?: string | null
  createdAt: string
}

export interface WorkPermitDetail {
  id: string
  permitNumber: string
  templateId: string
  templateName: string
  templateNameAr?: string
  issueDate?: string
  startTime: string
  endTime: string
  location: string | null
  locationAr: string | null
  siteId?: string | null
  departmentId?: string | null
  executorId: string | null
  executorName: string | null
  executorNameAr?: string | null
  safetySupervisorId: string | null
  safetySupervisorName: string | null
  requestedByDeptHeadId: string | null
  requestedByDeptHeadName: string | null
  requestedByGroupSupervisorId: string | null
  requestedByGroupSupervisorName: string | null
  workers: PermitWorker[]
  formData?: unknown | null
  requirements: PermitRequirement[]
  isDeptHeadSigned: boolean
  deptHeadSignedAt: string | null
  deptHeadSignature: string | null
  isGroupSupervisorSigned: boolean
  groupSupervisorSignedAt: string | null
  groupSupervisorSignature: string | null
  isSafetySupervisorSigned: boolean
  safetySupervisorSignedAt: string | null
  safetySupervisorSignature: string | null
  isExecutorCompleted: boolean
  executorCompletedAt: string | null
  executorCompletionSignature: string | null
  isSafetyManagerClosed: boolean
  safetyManagerClosedAt: string | null
  safetyManagerSignature: string | null
  status: number
  statusName: string
  statusNameAr: string
  statusColor?: string
  createdAt: string
  createdByName?: string | null
  createdByNameAr?: string | null
}

export interface WorkPermitParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  status?: string
  executorId?: string
  from?: string
  to?: string
}

export interface WorkPermitListResponse {
  items: WorkPermitListItem[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

// ── Create / Update Models ──────────────────────────────────────────────────

export interface CreatePermitPayload {
  templateId: string
  startTime: string
  endTime: string
  location?: string | null
  locationAr?: string | null
  departmentId?: string | null
  siteId?: string | null
  executorId?: string | null
  safetySupervisorId?: string | null
  requestedByDeptHeadId?: string | null
  requestedByGroupSupervisorId?: string | null
  workerIds?: string[] | null
  formDataOverrides?: unknown | null
}

export interface CreatePermitTypePayload {
  name: string
  nameAr?: string | null
  description?: string | null
  descriptionAr?: string | null
  displayOrder?: number
}

export interface UpdatePermitTypePayload {
  id: number
  name?: string | null
  nameAr?: string | null
  description?: string | null
  descriptionAr?: string | null
  displayOrder?: number | null
  isActive?: boolean | null
}

export interface CreatePermitTemplatePayload {
  name: string
  nameAr?: string | null
  description?: string | null
  descriptionAr?: string | null
  permitTypeIds?: number[] | null
  formData?: unknown | null
  requirements?: RequirementModel[] | null
}

export interface UpdatePermitTemplatePayload {
  id: string
  name?: string | null
  nameAr?: string | null
  description?: string | null
  descriptionAr?: string | null
  permitTypeIds?: number[] | null
  formData?: unknown | null
  requirements?: RequirementModel[] | null
  isActive?: boolean | null
}

export interface UpdatePermitRequirementPayload {
  isChecked?: boolean
  note?: string | null
}

const EP = ENDPOINT_PATHS.operationsSafety.workPermits

// ── Permit Types API ────────────────────────────────────────────────────────

export const getWorkPermitsTypes = async (params: WorkPermitTypesParams = {}): Promise<WorkPermitTypesResponse> => {
  try {
    const response = await axiosInstance.get(`${EP.workPermitsTypesSettings}/paged`, { params })
    return response.data
  } catch (error) {
    console.error('[workPermits] getWorkPermitsTypes error:', error)
    throw error
  }
}

export const getAllWorkPermitTypes = async (): Promise<WorkPermitType[]> => {
  try {
    const response = await axiosInstance.get(EP.types.list)
    return response.data
  } catch (error) {
    console.error('[workPermits] getAllWorkPermitTypes error:', error)
    throw error
  }
}

export const addWorkPermitsType = async (payload: CreatePermitTypePayload): Promise<WorkPermitType> => {
  try {
    const response = await axiosInstance.post(EP.types.create, payload)
    return response.data
  } catch (error) {
    console.error('[workPermits] addWorkPermitsType error:', error)
    throw error
  }
}

export const updateWorkPermitsType = async (id: number, payload: UpdatePermitTypePayload): Promise<WorkPermitType> => {
  try {
    const response = await axiosInstance.put(EP.types.update(id), payload)
    return response.data
  } catch (error) {
    console.error('[workPermits] updateWorkPermitsType error:', error)
    throw error
  }
}

export const deleteWorkPermitsType = async (id: number): Promise<void> => {
  try {
    await axiosInstance.delete(EP.types.delete(id))
  } catch (error) {
    console.error('[workPermits] deleteWorkPermitsType error:', error)
    throw error
  }
}

// ── Permit Templates API ────────────────────────────────────────────────────

export const getWorkPermitsTemplates = async (
  params: WorkPermitTemplatesParams = {}
): Promise<WorkPermitTemplatesResponse> => {
  try {
    const response = await axiosInstance.get(`${EP.workPermitsTemplatesSettings}/paged`, { params })
    return response.data
  } catch (error) {
    console.error('[workPermits] getWorkPermitsTemplates error:', error)
    throw error
  }
}

export const getAllWorkPermitTemplates = async (): Promise<WorkPermitTemplate[]> => {
  try {
    const response = await axiosInstance.get(EP.templates.list)
    return response.data
  } catch (error) {
    console.error('[workPermits] getAllWorkPermitTemplates error:', error)
    throw error
  }
}

export const getWorkPermitTemplateById = async (id: string): Promise<WorkPermitTemplate> => {
  try {
    const response = await axiosInstance.get(EP.templates.detail(id))
    return response.data
  } catch (error) {
    console.error('[workPermits] getWorkPermitTemplateById error:', error)
    throw error
  }
}

export const addWorkPermitsTemplate = async (payload: CreatePermitTemplatePayload): Promise<WorkPermitTemplate> => {
  try {
    const response = await axiosInstance.post(EP.templates.create, payload)
    return response.data
  } catch (error) {
    console.error('[workPermits] addWorkPermitsTemplate error:', error)
    throw error
  }
}

export const updateWorkPermitsTemplate = async (
  id: string,
  payload: UpdatePermitTemplatePayload
): Promise<WorkPermitTemplate> => {
  try {
    const response = await axiosInstance.put(EP.templates.update(id), payload)
    return response.data
  } catch (error) {
    console.error('[workPermits] updateWorkPermitsTemplate error:', error)
    throw error
  }
}

export const deleteWorkPermitsTemplate = async (id: string): Promise<void> => {
  try {
    await axiosInstance.delete(EP.templates.delete(id))
  } catch (error) {
    console.error('[workPermits] deleteWorkPermitsTemplate error:', error)
    throw error
  }
}

export const toggleWorkPermitTemplate = async (id: string, isActive: boolean): Promise<void> => {
  try {
    await axiosInstance.patch(`${EP.templates.toggle(id)}?isActive=${isActive}`)
  } catch (error) {
    console.error('[workPermits] toggleWorkPermitTemplate error:', error)
    throw error
  }
}

// ── Permits API ─────────────────────────────────────────────────────────────

export const getPermits = async (params: WorkPermitParams = {}): Promise<WorkPermitListResponse> => {
  try {
    const response = await axiosInstance.get(EP.permits.list, { params })
    if (Array.isArray(response.data)) {
      return {
        items: response.data,
        totalCount: response.data.length,
        page: 1,
        pageSize: response.data.length || 10,
        totalPages: 1,
        hasPreviousPage: false,
        hasNextPage: false
      }
    }
    return response.data
  } catch (error) {
    console.error('[workPermits] getPermits error:', error)
    throw error
  }
}

export const getPermitById = async (id: string): Promise<WorkPermitDetail> => {
  try {
    const response = await axiosInstance.get(EP.permits.detail(id))
    return response.data
  } catch (error) {
    console.error('[workPermits] getPermitById error:', error)
    throw error
  }
}

export const createPermit = async (payload: CreatePermitPayload): Promise<WorkPermitDetail> => {
  try {
    const response = await axiosInstance.post(EP.permits.create, payload)
    return response.data
  } catch (error) {
    console.error('[workPermits] createPermit error:', error)
    throw error
  }
}

export const deletePermit = async (id: string): Promise<void> => {
  try {
    await axiosInstance.delete(EP.permits.delete(id))
  } catch (error) {
    console.error('[workPermits] deletePermit error:', error)
    throw error
  }
}

export const generatePermitNumber = async (): Promise<string> => {
  try {
    const response = await axiosInstance.get(EP.permits.generateNumber)
    return response.data
  } catch (error) {
    console.error('[workPermits] generatePermitNumber error:', error)
    throw error
  }
}

export const updatePermitStatus = async (id: string, status: string): Promise<void> => {
  try {
    await axiosInstance.patch(EP.permits.status(id), { permitId: id, status }, { headers: { 'Content-Type': 'application/json' } })
  } catch (error) {
    console.error('[workPermits] updatePermitStatus error:', error)
    throw error
  }
}

export const startWork = async (id: string, signature: string): Promise<void> => {
  try {
    await axiosInstance.post(EP.permits.startWork(id), signature)
  } catch (error) {
    console.error('[workPermits] startWork error:', error)
    throw error
  }
}

// ── Signature Workflow API ──────────────────────────────────────────────────

export const signDeptHead = async (id: string, signature: string): Promise<void> => {
  try {
    await axiosInstance.post(EP.permits.signDeptHead(id), signature)
  } catch (error) {
    console.error('[workPermits] signDeptHead error:', error)
    throw error
  }
}

export const signGroupSupervisor = async (id: string, signature: string): Promise<void> => {
  try {
    await axiosInstance.post(EP.permits.signGroupSupervisor(id), signature)
  } catch (error) {
    console.error('[workPermits] signGroupSupervisor error:', error)
    throw error
  }
}

export const signSafetySupervisor = async (id: string, signature: string): Promise<void> => {
  try {
    await axiosInstance.post(EP.permits.signSafetySupervisor(id), signature)
  } catch (error) {
    console.error('[workPermits] signSafetySupervisor error:', error)
    throw error
  }
}

export const signExecutorCompletion = async (id: string, signature: string): Promise<void> => {
  try {
    await axiosInstance.post(EP.permits.signExecutorCompletion(id), signature)
  } catch (error) {
    console.error('[workPermits] signExecutorCompletion error:', error)
    throw error
  }
}

export const signSafetyManager = async (id: string, signature: string): Promise<void> => {
  try {
    await axiosInstance.post(EP.permits.signSafetyManager(id), signature)
  } catch (error) {
    console.error('[workPermits] signSafetyManager error:', error)
    throw error
  }
}

// ── Workers API ─────────────────────────────────────────────────────────────

export const getPermitWorkers = async (permitId: string): Promise<PermitWorker[]> => {
  try {
    const response = await axiosInstance.get(EP.workers.list(permitId))
    return response.data
  } catch (error) {
    console.error('[workPermits] getPermitWorkers error:', error)
    throw error
  }
}

export const acknowledgeWorker = async (permitId: string, workerId: string, signature: string): Promise<void> => {
  try {
    await axiosInstance.post(EP.workers.acknowledge(permitId, workerId), signature)
  } catch (error) {
    console.error('[workPermits] acknowledgeWorker error:', error)
    throw error
  }
}

// ── Requirements API ────────────────────────────────────────────────────────

export const getPermitRequirements = async (permitId: string): Promise<PermitRequirement[]> => {
  try {
    const response = await axiosInstance.get(EP.requirements.list(permitId))
    return response.data
  } catch (error) {
    console.error('[workPermits] getPermitRequirements error:', error)
    throw error
  }
}

export const updatePermitRequirement = async (
  permitId: string,
  requirementId: string,
  payload: UpdatePermitRequirementPayload
): Promise<void> => {
  try {
    await axiosInstance.put(EP.requirements.update(permitId, requirementId), { permitId, requirementId, ...payload })
  } catch (error) {
    console.error('[workPermits] updatePermitRequirement error:', error)
    throw error
  }
}
