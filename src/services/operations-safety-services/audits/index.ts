import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import axiosInstance from '@/libs/axios'
import type {
  ApproveAuditFindingModel,
  AuditDataType,
  AuditFinding,
  AuditFindingListResponse,
  AuditFindingLookupResponse,
  AuditListResponse,
  AuditTemplateDetailsDTO,
  AuditType,
  AuditsParams,
  CompleteAuditFindingModel,
  CreateAuditFindingModel,
  CreateAuditModel,
  CreateAuditTemplateModel,
  CreateAuditTypeModel,
  RejectAuditFindingModel,
  UpdateAuditModel,
  UpdateAuditTemplateModel,
  UpdateAuditTypeModel
} from './types'

// Audits

export const getAuditsPaged = async (params: AuditsParams = {}): Promise<AuditListResponse> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.operationsSafety.audits.paged, { params })

  return response.data
}

export const getAuditById = async (id: string | number): Promise<AuditDataType> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.operationsSafety.audits.byId(id))

  return response.data
}

export const createAudit = async (payload: CreateAuditModel): Promise<AuditDataType> => {
  try {
    // NOTE: This endpoint is unconfirmed by backend.
    // Assuming /paged or / is the base. Using standard POST pattern.
    const response = await axiosInstance.post(ENDPOINT_PATHS.operationsSafety.audits.base, payload)

    return response.data
  } catch (error) {
    console.error('Error creating audit:', error)
    throw error
  }
}

export const updateAudit = async (id: string, payload: UpdateAuditModel): Promise<AuditDataType> => {
  try {
    const response = await axiosInstance.put(ENDPOINT_PATHS.operationsSafety.audits.byId(id), payload)

    return response.data
  } catch (error) {
    console.error('Error updating audit:', error)
    throw error
  }
}

export const deleteAudit = async (id: string | number): Promise<void> => {
  await axiosInstance.delete(ENDPOINT_PATHS.operationsSafety.audits.byId(id))
}

export const startAudit = async (id: string | number): Promise<void> => {
  await axiosInstance.post(ENDPOINT_PATHS.operationsSafety.audits.start(id))
}

export const completeAudit = async (id: string | number): Promise<void> => {
  await axiosInstance.post(ENDPOINT_PATHS.operationsSafety.audits.complete(id))
}

export const signAudit = async (id: string | number, signature: string): Promise<void> => {
  await axiosInstance.post(ENDPOINT_PATHS.operationsSafety.audits.sign(id), signature)
}

export const closeAudit = async (id: string | number, signature: string = ''): Promise<void> => {
  await axiosInstance.post(ENDPOINT_PATHS.operationsSafety.audits.close(id), signature)
}

export const createAuditFromTemplate = async (templateId: string): Promise<AuditDataType> => {
  const response = await axiosInstance.post(ENDPOINT_PATHS.operationsSafety.audits.fromTemplate(templateId))

  return response.data
}

// Templates

export const getAuditTemplatesPaged = async (params: any = {}): Promise<any> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.operationsSafety.audits.templates.paged, { params })

  return response.data
}

export const getAuditTemplatesAll = async (): Promise<any[]> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.operationsSafety.audits.templates.all)

  return response.data
}

export const getAuditTemplateById = async (id: string): Promise<AuditTemplateDetailsDTO> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.operationsSafety.audits.templates.byId(id))

  return response.data
}

export const createAuditTemplate = async (payload: CreateAuditTemplateModel): Promise<any> => {
  const response = await axiosInstance.post(ENDPOINT_PATHS.operationsSafety.audits.templates.base, payload)

  return response.data
}

export const updateAuditTemplate = async (id: string, payload: UpdateAuditTemplateModel): Promise<any> => {
  const response = await axiosInstance.put(ENDPOINT_PATHS.operationsSafety.audits.templates.byId(id), payload)

  return response.data
}

export const deleteAuditTemplate = async (id: string): Promise<void> => {
  await axiosInstance.delete(ENDPOINT_PATHS.operationsSafety.audits.templates.byId(id))
}

// Findings

export const getAuditFindingsPaged = async (params: any = {}): Promise<AuditFindingLookupResponse> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.operationsSafety.audits.findings.paged, { params })

  return response.data
}

export const getMyAuditFindingsPaged = async (params: any = {}): Promise<AuditFindingListResponse> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.operationsSafety.audits.findings.myFindings, { params })

  return response.data
}

export const createAuditFinding = async (payload: CreateAuditFindingModel): Promise<AuditFinding> => {
  const response = await axiosInstance.post(ENDPOINT_PATHS.operationsSafety.audits.findings.base, payload)

  return response.data
}

export const updateAuditFinding = async (id: string, payload: any): Promise<AuditFinding> => {
  const response = await axiosInstance.put(`${ENDPOINT_PATHS.operationsSafety.audits.findings.base}/${id}`, payload)

  return response.data
}

export const deleteAuditFinding = async (id: string): Promise<void> => {
  await axiosInstance.delete(`${ENDPOINT_PATHS.operationsSafety.audits.findings.base}/${id}`)
}

export const approveAuditFinding = async (id: string, payload: ApproveAuditFindingModel): Promise<void> => {
  await axiosInstance.post(ENDPOINT_PATHS.operationsSafety.audits.findings.approve(id), payload)
}

export const rejectAuditFinding = async (id: string, payload: RejectAuditFindingModel): Promise<void> => {
  await axiosInstance.post(ENDPOINT_PATHS.operationsSafety.audits.findings.reject(id), payload)
}

export const completeAuditFinding = async (id: string, payload: CompleteAuditFindingModel): Promise<void> => {
  await axiosInstance.post(ENDPOINT_PATHS.operationsSafety.audits.findings.complete(id), payload)
}

export const assignAuditFindingToUser = async (findingId: string, userId: string): Promise<void> => {
  await axiosInstance.post(ENDPOINT_PATHS.operationsSafety.audits.findings.assignUser(findingId, userId))
}

export const assignAuditFindingToDepartment = async (findingId: string, departmentId: string): Promise<void> => {
  await axiosInstance.post(ENDPOINT_PATHS.operationsSafety.audits.findings.assignDepartment(findingId, departmentId))
}

// Types

export const getAuditTypes = async (): Promise<AuditType[]> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.operationsSafety.audits.types.base)

  return response.data
}

export const getAuditTypesPaged = async (params: any = {}): Promise<any> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.operationsSafety.audits.types.paged, { params })

  return response.data
}

export const getAuditTypeById = async (id: number): Promise<AuditType> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.operationsSafety.audits.types.byId(id))

  return response.data
}

export const createAuditType = async (payload: CreateAuditTypeModel): Promise<AuditType> => {
  const response = await axiosInstance.post(ENDPOINT_PATHS.operationsSafety.audits.types.base, payload)

  return response.data
}

export const updateAuditType = async (id: number, payload: UpdateAuditTypeModel): Promise<AuditType> => {
  const response = await axiosInstance.put(ENDPOINT_PATHS.operationsSafety.audits.types.byId(id), payload)

  return response.data
}

export const deleteAuditType = async (id: number): Promise<void> => {
  await axiosInstance.delete(ENDPOINT_PATHS.operationsSafety.audits.types.byId(id))
}

export const uploadAuditFile = async (file: File): Promise<any> => {
  const formData = new FormData()

  formData.append('file', file)

  const response = await axiosInstance.post(ENDPOINT_PATHS.operationsSafety.audits.upload, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

  return response.data
}
export * from './reports'
