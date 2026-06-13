import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import axiosInstance from '@/libs/axios'
import {
  mergeRuntimeAndTemplateFindings,
  parseFindingsApiResponse
} from './normalizeAuditFindings'

export {
  mergeRuntimeAndTemplateFindings,
  parseFindingsApiResponse
} from './normalizeAuditFindings'
import type {
  ApproveAuditFindingModel,
  AuditDataType,
  AuditFinding,
  AuditFindingListResponse,
  AuditListResponse,
  AuditStatisticsParams,
  AuditStatisticsResponse,
  AuditTemplateDetailsDTO,
  AuditType,
  AuditsParams,
  CompleteAuditFindingModel,
  CreateAuditFindingModel,
  CreateAuditModel,
  CreateAuditFromTemplateModel,
  CreateAuditTemplateModel,
  CreateAuditTypeModel,
  RejectAuditFindingModel,
  TemplateFindingItemModel,
  UpdateAuditModel,
  UpdateAuditTemplateModel,
  UpdateAuditTypeModel,
  AuditTemplatesResponse,
  AuditTemplateListItemDTO,
  TemplateFindingLookupItem
} from './types'

// Audits

export function normalizeAuditsPagedResponse(
  data: unknown,
  params: AuditsParams = {}
): AuditListResponse {
  const page = params.Page ?? 1
  const pageSize = params.PageSize ?? 10

  const empty: AuditListResponse = {
    items: [],
    totalCount: 0,
    page,
    pageSize,
    totalPages: 0,
    hasPreviousPage: false,
    hasNextPage: false
  }

  if (!data || typeof data !== 'object') return empty

  const raw = data as Record<string, unknown>
  const items = (Array.isArray(raw.items) ? raw.items : []) as AuditListResponse['items']

  return {
    items,
    totalCount: Number(raw.totalCount ?? items.length),
    page: Number(raw.page ?? page),
    pageSize: Number(raw.pageSize ?? pageSize),
    totalPages: Number(raw.totalPages ?? 1),
    hasPreviousPage: Boolean(raw.hasPreviousPage),
    hasNextPage: Boolean(raw.hasNextPage)
  }
}

export const getAuditsPaged = async (params: AuditsParams = {}): Promise<AuditListResponse> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.operationsSafety.audits.paged, { params })

  return normalizeAuditsPagedResponse(response.data, params)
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

export type AuditFromTemplateAssignmentMode = 'department' | 'users'

/** Build POST body: either departmentId OR auditorIds — never empty-string departmentId. */
export function buildCreateAuditFromTemplatePayload(
  templateId: string,
  auditDate: Date,
  mode: AuditFromTemplateAssignmentMode,
  fields: {
    departmentId?: string
    auditorIds?: string[]
    externalAuditorIds?: string[]
  }
): CreateAuditFromTemplateModel {
  const payload: CreateAuditFromTemplateModel = {
    templateId,
    auditDate: auditDate.toISOString()
  }

  if (mode === 'department') {
    payload.departmentId = fields.departmentId?.trim()

return payload
  }

  payload.auditorIds = (fields.auditorIds || []).map(id => id.trim()).filter(Boolean)

  const externalIds = (fields.externalAuditorIds || []).map(id => id.trim()).filter(Boolean)

  if (externalIds.length > 0) {
    payload.externalAuditorIds = externalIds
  }

  return payload
}

export const createAuditFromTemplate = async (
  templateId: string,
  payload: CreateAuditFromTemplateModel
): Promise<AuditDataType> => {
  const response = await axiosInstance.post(
    ENDPOINT_PATHS.operationsSafety.audits.fromTemplate(templateId),
    payload
  )

  return response.data
}

// Templates

type AuditTemplatesPagedParams = {
  Page?: number
  PageSize?: number
  SearchTerm?: string
}

const filterTemplatesBySearch = (
  items: AuditTemplateListItemDTO[],
  searchTerm?: string
): AuditTemplateListItemDTO[] => {
  const query = searchTerm?.trim()

  if (!query) return items

  const lower = query.toLowerCase()

  return items.filter(item => {
    const fields = [
      item.name,
      item.nameAr,
      item.description,
      item.descriptionAr,
      item.auditTypeName,
      item.auditTypeNameAr,
      item.createdByName,
      ...(item.findings || []).flatMap(finding => [
        finding.finding,
        finding.findingAr,
        finding.recommendation,
        finding.recommendationAr
      ])
    ]

    return fields.some(value => value && (value.toLowerCase().includes(lower) || value.includes(query)))
  })
}

const toTemplatesPagedResponse = (
  items: AuditTemplateListItemDTO[],
  params: AuditTemplatesPagedParams = {}
): AuditTemplatesResponse => {
  const page = params.Page ?? 1
  const pageSize = params.PageSize ?? 10
  const start = (page - 1) * pageSize

  const sorted = [...items].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )

  return {
    items: sorted.slice(start, start + pageSize),
    totalCount: sorted.length,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(sorted.length / pageSize) || 1)
  }
}

/** API returns a plain array from GET /Audits/templates; pagination/search are applied client-side. */
export const getAuditTemplatesPaged = async (
  params: AuditTemplatesPagedParams = {}
): Promise<AuditTemplatesResponse> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.operationsSafety.audits.templates.base)
  const data = response.data

  if (data && typeof data === 'object' && 'items' in data) {
    return data as AuditTemplatesResponse
  }

  const items = (Array.isArray(data) ? data : []) as AuditTemplateListItemDTO[]
  const filtered = filterTemplatesBySearch(items, params.SearchTerm)

  return toTemplatesPagedResponse(filtered, params)
}

export const getAuditTemplatesAll = async (): Promise<AuditTemplateListItemDTO[]> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.operationsSafety.audits.templates.all)
    const data = response.data

    if (Array.isArray(data)) return data

    if (data && typeof data === 'object' && 'items' in data) {
      return (data as AuditTemplatesResponse).items
    }
  } catch {
    // fall through to base list
  }

  const response = await axiosInstance.get(ENDPOINT_PATHS.operationsSafety.audits.templates.base)
  const data = response.data

  return Array.isArray(data) ? data : []
}

export const extractTemplateFindingsFromTemplates = (
  templates: AuditTemplateListItemDTO[]
): TemplateFindingLookupItem[] => {
  const seen = new Set<string>()
  const items: TemplateFindingLookupItem[] = []

  for (const template of templates) {
    for (const finding of template.findings || []) {
      const key = finding.id || `${finding.finding}::${finding.recommendation}`

      if (seen.has(key)) continue
      seen.add(key)

      items.push({
        id: finding.id || key,
        finding: finding.finding,
        findingAr: finding.findingAr,
        recommendation: finding.recommendation,
        recommendationAr: finding.recommendationAr || ''
      })
    }
  }

  return items
}

/** @deprecated Use extractTemplateFindingsFromTemplates */
export const extractFindingsFromTemplates = extractTemplateFindingsFromTemplates

/**
 * Predefined findings library for template builder UI only.
 * Does NOT call runtime GET /Audits/findings/paged.
 */
export const getTemplateFindingsLibrary = async (): Promise<TemplateFindingLookupItem[]> => {
  const templates = await getAuditTemplatesAll()

  return extractTemplateFindingsFromTemplates(templates)
}

/** @deprecated Use getTemplateFindingsLibrary for template forms */
export const getAuditFindingsLookup = getTemplateFindingsLibrary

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

// Runtime findings (workflow / corrective actions — NOT template predefined findings)

export const getAuditFindingsByAuditId = async (auditId: string): Promise<AuditFinding[]> => {
  const response = await axiosInstance.get(
    ENDPOINT_PATHS.operationsSafety.audits.findings.byAuditId(auditId)
  )

  return parseFindingsApiResponse(response.data, auditId)
}

/** Runtime findings merged with template snapshots not yet posted. */
export const getAuditFindingsMerged = async (
  auditId: string,
  templateFindings?: TemplateFindingItemModel[]
): Promise<AuditFinding[]> => {
  const runtime = await getAuditFindingsByAuditId(auditId)

  return mergeRuntimeAndTemplateFindings(runtime, templateFindings, auditId)
}

export const getRuntimeAuditFindingsPaged = async (params: {
  auditId?: string
  assigneeId?: string
  status?: string
  Page?: number
  PageSize?: number
  SearchTerm?: string
} = {}): Promise<AuditFindingListResponse> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.operationsSafety.audits.findings.paged, { params })

  return response.data
}

/** @deprecated Use getRuntimeAuditFindingsPaged — returns runtime findings only */
export const getAuditFindingsPaged = getRuntimeAuditFindingsPaged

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

export const uploadFindingAttachment = async (
  findingId: string | number,
  file: File
): Promise<any> => {
  const formData = new FormData()

  formData.append('file', file)

  const response = await axiosInstance.post(
    ENDPOINT_PATHS.operationsSafety.audits.findings.attachments(findingId),
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' }
    }
  )

  return response.data
}

export const deleteFindingAttachment = async (
  findingId: string | number,
  filePath: string
): Promise<void> => {
  await axiosInstance.delete(
    ENDPOINT_PATHS.operationsSafety.audits.findings.deleteAttachment(findingId, filePath)
  )
}

export const getAuditStatistics = async (
  params?: AuditStatisticsParams
): Promise<AuditStatisticsResponse> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.operationsSafety.audits.statistics, { params })

  return response.data?.data ?? response.data
}

export * from './reports'
