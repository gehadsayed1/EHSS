import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

const EP = ENDPOINT_PATHS.operationsSafety.confinedSpace

export enum PermitStatus {
  Draft = 0,
  PendingApproval = 1,
  Approved = 2,
  InProgress = 3,
  Completed = 4,
  Closed = 5
}

export interface ConfinedSpaceHazard {
  name: string
  nameAr: string
  source: string
  sourceAr: string | null
  severity: string
  severityName?: string
  control: string
  controlAr: string | null
}

export interface PpeItemDto {
  name: string
  nameAr: string
  isMet: boolean
}

export interface SafetyRequirementItemDto {
  name: string
  nameAr: string
  isMet: boolean
}

export interface UpdatePermitStatusPayload {
  status: number
}

export interface ConfinedSpaceEntryCondition {
  condition: string
  conditionAr: string
  requirement: string
  requirementAr: string | null
  isRequired: boolean
  isMet: boolean
  notes: string | null
}

export interface ConfinedSpaceTemplateListItemDTO {
  id: string
  name: string
  nameAr: string
  description: string | null
  descriptionAr: string | null
  hazards: ConfinedSpaceHazard[]
  entryConditions: ConfinedSpaceEntryCondition[]
  requiredPpe: string[]
  safetyRequirements: string[]
  isActive: boolean
  createdById: string
  createdByName: string | null
  createdAt: string
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface ConfinedSpaceTemplateDetailType extends ConfinedSpaceTemplateListItemDTO {}

export interface ConfinedSpaceWorker {
  id: string
  workerId: string
  workerName: string
  workerNameAr: string
  hasAcknowledged: boolean
  acknowledgmentSignature: string | null
  acknowledgedAt: string | null
  hasCompleted: boolean
  completionSignature: string | null
  completedAt: string | null
}

export interface ConfinedSpaceGasReading {
  id: string
  permitId: string
  readingTime: string
  oxygenLevel: number
  flammableGas: number
  carbonMonoxide: number
  hydrogenSulfide: number
  recordedById: string | null
  recordedByName: string | null
  notes: string
}

export interface ConfinedSpacePermitListItemDTO {
  id: string
  permitNumber: string
  templateId: string
  templateName: string
  location: string
  locationAr: string
  boundaries: string
  boundariesAr: string
  startDate: string
  endDate: string
  supervisorId: string
  supervisorName: string
  safetySupervisorId: string
  safetySupervisorName: string
  hazards: ConfinedSpaceHazard[]
  entryConditions: ConfinedSpaceEntryCondition[]
  requiredPpe: string[]
  requiredPpeItems: PpeItemDto[]
  safetyRequirements: string[]
  safetyRequirementItems: SafetyRequirementItemDto[]
  status: number
  statusName: string
  statusColor: string
  workers: ConfinedSpaceWorker[]
  preEntryMeetingDate: string | null
  workStartedAt: string | null
  workCompletedAt: string | null
  closedAt: string | null
  closedByName: string | null
  safetySupervisorSignature: string | null
  safetySupervisorSignedAt: string | null
  workStartSignature: string | null
  workCompletedSignature: string | null
  closeSignature: string | null
  createdById: string
  createdByName: string
  createdAt: string
  updatedAt: string | null
  totalWorkers: number
  acknowledgedWorkers: number
  completedWorkers: number
  allWorkersAcknowledged: boolean
  allWorkersCompleted: boolean
}

export interface ConfinedSpacePermitListResponse {
  items: ConfinedSpacePermitListItemDTO[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface ConfinedSpacePermitDetailType extends ConfinedSpacePermitListItemDTO {}

export interface ConfinedSpaceStatistics {
  totalPermits: number
  activePermits: number
  approvedPermits: number
  inProgressPermits: number
  completedPermits: number
  closedPermits: number
  totalWorkers: number
  workersAcknowledged: number
  workersCompleted: number
  totalTemplates: number
  activeTemplates: number
  permitsByStatus: Record<string, number>
  completionRate: number
  [key: string]: unknown
}

export interface ConfinedSpacePermitParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  status?: string
  location?: string
  from?: string
  to?: string
}

export interface ConfinedSpaceTemplatesParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  isActive?: boolean
}

export interface ConfinedSpaceWorkersParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  status?: string
}

export interface ConfinedSpaceGasReadingsParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  gasType?: string
}

export interface CreatePermitPayload {
  templateId: string
  location: string
  locationAr: string
  boundaries: string
  boundariesAr: string
  startDate: string
  endDate: string
  supervisorId: string
  safetySupervisorId: string
  workerIds: string[]
}

export interface UpdatePermitPayload {
  id: string
  location: string
  locationAr: string
  boundaries: string
  boundariesAr: string
  startDate: string
  endDate: string
  supervisorId: string
  safetySupervisorId: string
  workerIds: string[]
  hazards: ConfinedSpaceHazard[]
  entryConditions: ConfinedSpaceEntryCondition[]
  requiredPpe: string[]
  safetyRequirements: string[]
  requiredPpeItems: PpeItemDto[]
  safetyRequirementItems: SafetyRequirementItemDto[]
}

export interface SignaturePayload {
  signature: string
}

export interface AcknowledgeWorkerPayload {
  workerId: string
  signature: string
}

export interface CompleteWorkerPayload {
  workerId: string
  signature: string
}

export interface CreateGasReadingPayload {
  permitId: string
  oxygenLevel: number
  flammableGas: number
  carbonMonoxide: number
  hydrogenSulfide: number
  notes: string
}

export interface CreateTemplateHazardPayload {
  name: string
  nameAr: string
  source: string
  sourceAr: string
  severity: string
  control: string
  controlAr: string
}

export interface CreateTemplateConditionPayload {
  condition: string
  conditionAr: string
  requirement: string
  requirementAr: string
  isRequired: boolean
}

export interface CreateTemplatePayload {
  name: string
  nameAr: string
  description: string
  descriptionAr: string
  hazards: CreateTemplateHazardPayload[]
  entryConditions: CreateTemplateConditionPayload[]
  requiredPpe: string[]
  safetyRequirements: string[]
}

export interface UpdateTemplatePayload extends CreateTemplatePayload {
  id: string
  isActive: boolean
}

export const getPermits = async (params: ConfinedSpacePermitParams = {}): Promise<ConfinedSpacePermitListResponse> => {
  try {
    const response = await axiosInstance.get(EP.permits.list, { params })

    
return response.data
  } catch (error) {
    console.error('[confinedSpace] getPermits error:', error)
    throw error
  }
}

export const getPermitById = async (id: string): Promise<ConfinedSpacePermitDetailType> => {
  try {
    const response = await axiosInstance.get(EP.permits.detail(id))

    
return response.data
  } catch (error) {
    console.error('[confinedSpace] getPermitById error:', error)
    throw error
  }
}

export const generatePermitNumber = async (): Promise<{ number: string }> => {
  try {
    const response = await axiosInstance.get(EP.permits.generateNumber)

    
return response.data
  } catch (error) {
    console.error('[confinedSpace] generatePermitNumber error:', error)
    throw error
  }
}

export const getTemplates = async (): Promise<ConfinedSpaceTemplateListItemDTO[]> => {
  try {
    const response = await axiosInstance.get(EP.templates.list)

    
return response.data
  } catch (error) {
    console.error('[confinedSpace] getTemplates error:', error)
    throw error
  }
}

export const getTemplateById = async (id: string): Promise<ConfinedSpaceTemplateDetailType> => {
  try {
    const response = await axiosInstance.get(EP.templates.detail(id))

    
return response.data
  } catch (error) {
    console.error('[confinedSpace] getTemplateById error:', error)
    throw error
  }
}

export const getTemplatesPaged = async (params?: {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  isActive?: boolean
}): Promise<{
  items: ConfinedSpaceTemplateListItemDTO[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}> => {
  try {
    const response = await axiosInstance.get(EP.templates.listPaged, { params })

    if (Array.isArray(response.data)) {
      return {
        items: response.data,
        totalCount: response.data.length,
        page: 1,
        pageSize: response.data.length,
        totalPages: 1,
        hasPreviousPage: false,
        hasNextPage: false
      }
    }

    
return response.data
  } catch (error) {
    console.error('[confinedSpace] getTemplatesPaged error:', error)
    throw error
  }
}

export const getWorkers = async (permitId: string): Promise<ConfinedSpaceWorker[]> => {
  try {
    const response = await axiosInstance.get(EP.workers.list(permitId))

    
return response.data
  } catch (error) {
    console.error('[confinedSpace] getWorkers error:', error)
    throw error
  }
}

export const getWorkersPaged = async (
  permitId: string,
  params?: ConfinedSpaceWorkersParams
): Promise<ConfinedSpacePermitListResponse> => {
  try {
    const response = await axiosInstance.get(EP.workers.listPaged(permitId), { params })

    
return response.data
  } catch (error) {
    console.error('[confinedSpace] getWorkersPaged error:', error)
    throw error
  }
}

export const getGasReadings = async (permitId: string): Promise<ConfinedSpaceGasReading[]> => {
  try {
    const response = await axiosInstance.get(EP.gasReadings.list(permitId))

    
return response.data
  } catch (error) {
    console.error('[confinedSpace] getGasReadings error:', error)
    throw error
  }
}

export const getGasReadingsPaged = async (
  permitId: string,
  params?: ConfinedSpaceGasReadingsParams
): Promise<{
  items: ConfinedSpaceGasReading[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}> => {
  try {
    const response = await axiosInstance.get(EP.gasReadings.listPaged(permitId), { params })

    
return response.data
  } catch (error) {
    console.error('[confinedSpace] getGasReadingsPaged error:', error)
    throw error
  }
}

export const getStatistics = async (): Promise<ConfinedSpaceStatistics> => {
  try {
    const response = await axiosInstance.get(EP.statistics.overview)

    
return response.data
  } catch (error) {
    console.error('[confinedSpace] getStatistics error:', error)
    throw error
  }
}

export const updatePermitStatus = async (id: string, payload: UpdatePermitStatusPayload): Promise<ConfinedSpacePermitDetailType> => {
  try {
    const response = await axiosInstance.patch(EP.permits.updateStatus(id), payload)

    
return response.data
  } catch (error) {
    console.error('[confinedSpace] updatePermitStatus error:', error)
    throw error
  }
}
