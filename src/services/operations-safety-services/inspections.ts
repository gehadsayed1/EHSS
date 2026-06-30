import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import axiosInstance from '@/libs/axios'
import type { CorrectiveStatus } from '@/types/corrective-status.enum'

export interface InspectionsParams {
  Page?: number
  PageSize?: number
  SearchTerm?: string
  status?: string
  inspectorId?: string
  from?: string
  to?: string
}


export interface InspectionResult {
  id: string
  inspectionItemId: string
  value: string
  isCompliant: boolean
  note: string | null
  noteAr: string | null
  imageUrl: string | null
  createdAt: string
}

// ─── DTO Split ────────────────────────────────────────────────────────────────
//
// InspectionListItemDTO — lean shape for list pages, tables, and dropdowns.
// Contains only the fields needed to render a row or option.
// Does NOT include nested results, findings arrays, or heavy relational data.
//
// InspectionDataType — full detail shape. Used for detail pages, forms, and edit views.
// InspectionDataType remains the canonical type; InspectionListItemDTO is a strict subset.
//
// Migration rule:
//   List queries  → return InspectionListItemDTO[]
//   Detail queries → return InspectionDataType
//   Dropdowns / lookups → use InspectionListItemDTO (id + title + inspectionNumber only)

export interface InspectionListItemDTO {
  id: string
  inspectionNumber: string
  templateId: string
  templateName: string
  templateNameAr: string
  location: string
  locationAr: string
  departmentId: string
  departmentName: string
  departmentNameAr: string
  inspectorId: string
  inspectorName: string
  inspectorNameAr: string
  scheduledDate: string
  status: number
  statusName: string
  statusNameAr: string
  statusColor: string
  isInspectorSigned: boolean
  inspectorSignature?: string
  createdAt: string
}

export interface InspectionListResponse {
  items: InspectionListItemDTO[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

// InspectionResponse is kept as an alias for backward compatibility.
// New code should use InspectionListResponse directly.
export type InspectionsResponse = InspectionListResponse

export interface InspectionDataType {
  id: string
  inspectionNumber: string
  templateId: string
  templateName: string
  templateNameAr: string
  location: string
  locationAr: string
  departmentId: string
  departmentName: string
  departmentNameAr: string
  inspectorId: string
  inspectorName: string
  inspectorNameAr: string
  scheduledDate: string
  startTime: string
  endTime: string | null
  status: number
  statusName: string
  statusNameAr: string
  statusColor: string
  isInspectorSigned: boolean
  inspectorSignature?: string
  results: InspectionResult[]
  findings: FindingType[]
  createdAt: string
}

export interface AddInspectionPayloadType {
  templateId: string
  location: string
  locationAr: string
  departmentId: string
  inspectorId: string
  scheduledDate: string
}

export interface updateInspectionPayloadType {
  id: string
  location: string
  locationAr: string
  departmentId: string
  inspectorId: string
  scheduledDate: string
  status: string
}

export interface InspectionTemplateType {
  id: string
  name: string
  nameAr: string
  description: string | null
  descriptionAr: string | null
  inspectionTypeId: number
  inspectionTypeName: string
  inspectionTypeNameAr: string
  checklistId: string
  checklistName: string
  checklistNameAr: string
  isActive: boolean
  createdByName: string | null
  createdAt: string
}

export interface InspectionTemplatesParams {
  Page?: number
  PageSize?: number
  SearchTerm?: string
  isActive?: string
  SortBy?: string
  SortOrder?: string
}

export interface InspectionTemplatesPagedResponse {
  items: InspectionTemplateType[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export interface AddInspectionTemplatePayloadType {
  name: string
  nameAr: string
  description: string
  descriptionAr: string
  inspectionTypeId: number
  checklistId: string
}

export interface SiteType {
  id: string
  name: string
  nameAr: string
  location: string
  latitude: string
  longitude: string
  address: string
  addressAr: string
  isActive: boolean
  usersCount: number
  createdAt: string
}

export interface DepartmentType {
  id: string
  name: string
  nameAr: string
  description: string | null
  descriptionAr: string | null
  managerId: string | null
  managerName: string | null
  parentDepartmentId: string | null
  parentDepartmentName: string | null
  isActive: boolean
  usersCount: number
  subDepartmentsCount: number
  createdAt: string
}

export interface InspectorResponse {
  role: string
  count: number
  users: UserType[]
}

export interface UserType {
  id: string
  email: string
  userName: string
  fullName: string
  fullNameAr: string
  departmentId: string | null
  departmentName: string | null
  departmentNameAr: string | null
  siteId: string | null
  siteName: string | null
  siteNameAr: string | null
  jobTitle: string | null
  jobTitleAr: string | null
  employeeId: string | null
  gender: string | null
  isActive: boolean
  lastLoginAt: string | null
  createdAt: string
  roles: string[]
}

export interface InspectionTypesParams {
  Page?: number
  PageSize?: number
  SearchTerm?: string
}

export interface InspectionTypesResponse {
  items: InspectionTypesDataType[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export interface InspectionTypesDataType {
  id: number
  name: string
  nameAr: string
  description: string | null
  descriptionAr: string | null
  frequencyDays: number
  isActive: boolean
  displayOrder: number
  createdAt: string
}

export interface InspectionChecklistsParams {
  Page?: number
  PageSize?: number
  SearchTerm?: string
  isActive?: boolean
}

export interface InspectionChecklistsResponse {
  items: InspectionChecklistsDataType[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export interface InspectionChecklistsDataType {
  id: string
  name: string
  nameAr: string
  description: string | null
  descriptionAr: string | null
  source: string
  isActive: boolean
  itemsCount: number
  createdByName: string | null
  createdAt: string
}

export type InspectionChecklistItem = {
  id: string
  text: string
  textAr: string
  category: string | null
  categoryAr: string | null
  responseType: string
  weight: string
  displayOrder: number
}

export type AddInspectionChecklistItemPayloadType = {
  checklistId: string
  text: string
  textAr: string
  category: string | null
  categoryAr: string | null
  responseType: string
  weight: string
  displayOrder: number
}

export interface InspectionResultType {
  inspectionItemId: string
  value: string
  isCompliant: boolean
  note: string
  noteAr: string
  imageUrl: string
}

export interface FindingType {
  id: string
  inspectionId: string
  inspectionItemId: string
  description: string
  descriptionAr: string
  severity: string
  correctiveAction: string
  correctiveActionAr: string
  assignedToUserId: string | null
  assignedToUserName: string | null
  assignedToDepartmentId: string | null
  assignedToDepartmentName: string | null
  assignmentType: string
  dueDate: string
  correctiveStatus: CorrectiveStatus
  correctiveStatusName: string
  correctiveStatusNameAr: string
  correctiveStatusColor: string
  completedAt: string | null
  approvedAt: string | null
  createdAt: string
  completionNote: string | null
  completionNoteAr: string | null
  completionAttachment: {
    fileName: string
    fileUrl: string
    fileType: string
    fileSize: number
  }
}

export interface MakeFindingPayload {
  inspectionItemId: string
  description: string
  descriptionAr: string
  imageUrls: string[]
  severity: string
  correctiveAction: string
  correctiveActionAr: string
  dueDate: string
}

export interface InspectionsStatisticsParams {
  from?: string
  to?: string
}

// الواجهة الرئيسية لبيانات الإحصائيات
export interface InspectionStatsData {
  totalInspections: number
  openInspections: number
  inProgressInspections: number
  closedInspections: number
  completionRate: number
  totalFindings: number
  openFindings: number
  inProgressFindings: number
  completedFindings: number
  approvedFindings: number
  findingsCompletionRate: number
  findingsApprovalRate: number
  totalResults: number
  compliantResults: number
  nonCompliantResults: number
  complianceRate: number
  todayInspections: number
  thisWeekInspections: number
  thisMonthInspections: number
  monthlyStats: MonthlyStat[]
  topInspectors: TopInspector[]
  departmentStats: DepartmentStat[]
  findingsBySeverity: FindingsBySeverity
}

// إحصائيات الشهور
export interface MonthlyStat {
  month: string // مثال: "2025-05"
  monthName: string // مثال: "May 2025"
  total: number
  closed: number
  complianceRate: number
}

// أفضل المفتشين
export interface TopInspector {
  inspectorId: string
  inspectorName: string
  inspectionsCount: number
  closedCount: number
  averageComplianceRate: number
}

// إحصائيات الأقسام
export interface DepartmentStat {
  departmentId: string
  departmentName: string
  inspectionsCount: number
  findingsCount: number
  openFindingsCount: number
  complianceRate: number
}

// توزيع الخطورة (Severity)
export interface FindingsBySeverity {
  منخفض: number
  متوسط: number
  عالي: number
}

export interface AddUser {
  email: string
  password: string
  fullName: string
  fullNameAr: string
  departmentId: string
  siteId: string
  jobTitle: string
  jobTitleAr: string
  employeeId: string
  gender: number
  phoneNumber: string
  isActive: boolean
  roles: string[]
}

export const getInspections = async (params: InspectionsParams = {}): Promise<InspectionsResponse> => {
  try {
    const response = await axiosInstance.get(`${ENDPOINT_PATHS.operationsSafety.inspections}/paged`, {
      params
    })

    return response.data
  } catch (error) {
    console.log('Error fetching inspections:', error)
    throw error
  }
}

export const getInspectionById = async (inspectionId: string): Promise<InspectionDataType> => {
  try {
    const response = await axiosInstance.get(`${ENDPOINT_PATHS.operationsSafety.inspections}/${inspectionId}`)

    return response.data
  } catch (error) {
    console.log('Error fetching inspection details:', error)
    throw error
  }
}

export const getInspection = async (inspectionId: string): Promise<InspectionDataType> => {
  try {
    const response = await axiosInstance.get(`${ENDPOINT_PATHS.operationsSafety.inspections}/${inspectionId}`)

    return response.data
  } catch (error) {
    console.log('Error fetching inspection data:', error)
    throw error
  }
}

export const addInspection = async (payload: Partial<AddInspectionPayloadType>): Promise<InspectionDataType> => {
  try {
    const response = await axiosInstance.post(
      `${ENDPOINT_PATHS.operationsSafety.inspections}/from-template/${payload.templateId}`,
      payload
    )

    return response.data
  } catch (error) {
    console.error('Error adding inspection:', error)
    throw error
  }
}

export const updateInspection = async (payload: Partial<updateInspectionPayloadType>): Promise<InspectionDataType> => {
  try {
    const response = await axiosInstance.put(`${ENDPOINT_PATHS.operationsSafety.inspections}/${payload.id}`, payload)

    return response.data
  } catch (error) {
    console.error('Error updating inspection:', error)
    throw error
  }
}

export const deleteInspection = async (id: string): Promise<void> => {
  try {
    await axiosInstance.delete(`${ENDPOINT_PATHS.operationsSafety.inspections}/${id}`)
  } catch (error) {
    console.error('Error deleting inspection:', error)
    throw error
  }
}

export const getInspectionTemplates = async (): Promise<InspectionTemplateType[]> => {
  try {
    const response = await axiosInstance.get(`${ENDPOINT_PATHS.operationsSafety.inspectionTemplates}`)

    return response.data
  } catch (error) {
    console.log('Error fetching inspection templates:', error)
    throw error
  }
}

export const getInspectionTemplate = async (templateId: string): Promise<InspectionTemplateType> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.operationsSafety.inspectionTemplateItem(templateId))

    return response.data
  } catch (error) {
    console.log('Error fetching inspection template:', error)
    throw error
  }
}

export const updateInspectionTemplate = async (
  templateId: string,
  payload: Partial<AddInspectionTemplatePayloadType & { isActive?: boolean }>
): Promise<InspectionTemplateType> => {
  try {
    const updatePayload = { id: templateId, ...payload }

    const response = await axiosInstance.put(
      ENDPOINT_PATHS.operationsSafety.inspectionTemplateItem(templateId),
      updatePayload
    )

    return response.data
  } catch (error) {
    console.error('Error updating inspection template:', error)
    throw error
  }
}

export const addInspectionTemplate = async (
  payload: Partial<AddInspectionTemplatePayloadType>
): Promise<InspectionTemplateType> => {
  try {
    const response = await axiosInstance.post(`${ENDPOINT_PATHS.operationsSafety.inspectionTemplates}`, payload)

    return response.data
  } catch (error) {
    console.error('Error adding inspection template:', error)
    throw error
  }
}

export const deleteInspectionTemplate = async (templateId: string): Promise<void> => {
  try {
    await axiosInstance.delete(`${ENDPOINT_PATHS.operationsSafety.inspectionTemplateDelete(templateId)}`)
  } catch (error) {
    console.error('Error deleting inspection template:', error)
    throw error
  }
}

export const getInspectionTemplatesPaged = async (
  params: InspectionTemplatesParams = {}
): Promise<InspectionTemplatesPagedResponse> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.operationsSafety.inspectionTemplatesPaged, { params })

    return response.data
  } catch (error) {
    console.log('Error fetching paged inspection templates:', error)
    throw error
  }
}

export const getSites = async (): Promise<SiteType[]> => {
  try {
    const response = await axiosInstance.get(`${ENDPOINT_PATHS.operationsSafety.sites}`)

    return response.data
  } catch (error) {
    console.log('Error fetching sites:', error)
    throw error
  }
}

export const getDepartments = async (): Promise<DepartmentType[]> => {
  try {
    const response = await axiosInstance.get(`${ENDPOINT_PATHS.operationsSafety.departments}`)

    return response.data
  } catch (error) {
    console.log('Error fetching departments:', error)
    throw error
  }
}

export const getInspectors = async (): Promise<InspectorResponse> => {
  try {
    const response = await axiosInstance.get(`${ENDPOINT_PATHS.operationsSafety.inspectors}`)

    return response.data
  } catch (error) {
    console.log('Error fetching inspectors:', error)
    throw error
  }
}

export const inspectionStart = async (inspectionId: string): Promise<InspectionDataType> => {
  try {
    const response = await axiosInstance.post(ENDPOINT_PATHS.operationsSafety.inspectionStart(inspectionId))

    return response.data
  } catch (error) {
    console.error('Error starting inspection:', error)
    throw error
  }
}

export const inspectionResults = async (
  inspectionId: string,
  payload: Partial<InspectionResultType>
): Promise<InspectionResult> => {
  try {
    const response = await axiosInstance.post(ENDPOINT_PATHS.operationsSafety.inspectionResults(inspectionId), payload)

    return response.data
  } catch (error) {
    console.error('Error sending item result:', error)
    throw error
  }
}

export const updateInspectionResult = async (
  resultId: string,
  payload: Partial<InspectionResultType>
): Promise<InspectionResult> => {
  try {
    const response = await axiosInstance.put(ENDPOINT_PATHS.operationsSafety.inspectionResultUpdate(resultId), payload)

    return response.data
  } catch (error) {
    console.error('Error updating inspection result:', error)
    throw error
  }
}

export const patchInspectionResult = async (
  resultId: string,
  payload: Partial<InspectionResultType>
): Promise<InspectionResult> => {
  try {
    const response = await axiosInstance.patch(ENDPOINT_PATHS.operationsSafety.inspectionResultPatch(resultId), payload)

    return response.data
  } catch (error) {
    console.error('Error patching inspection result:', error)
    throw error
  }
}


export const inspectionEnd = async (inspectionId: string, signature: string): Promise<InspectionDataType> => {
  try {
    const response = await axiosInstance.post(
      ENDPOINT_PATHS.operationsSafety.inspectionEnd(inspectionId),
      signature,
      { headers: { 'Content-Type': 'application/json' } }
    )

    return response.data
  } catch (error) {
    console.error('Error ending inspection:', error)
    throw error
  }
}

export const inspectionCreateFinding = async (
  inspectionId: string,
  payload: MakeFindingPayload
): Promise<FindingType> => {
  try {
    const response = await axiosInstance.post(
      ENDPOINT_PATHS.operationsSafety.inspectionCreateFinding(inspectionId),
      payload
    )

    return response.data
  } catch (error) {
    console.error('Error creating inspection finding:', error)
    throw error
  }
}

export const getInspectionFindings = async (inspectionId: string): Promise<FindingType[]> => {
  try {
    const response = await axiosInstance.get(`${ENDPOINT_PATHS.operationsSafety.inspectionFindings(inspectionId)}`)

    return response.data
  } catch (error) {
    console.log('Error fetching inspection findings:', error)
    throw error
  }
}

export const getInspectionCorrectorFindings = async (): Promise<FindingType[]> => {
  try {
    const response = await axiosInstance.get(`${ENDPOINT_PATHS.operationsSafety.inspectionCorrectorFindings}`)

    return response.data
  } catch (error) {
    console.log('Error fetching inspection corrector findings:', error)
    throw error
  }
}

export const getUsers = async (): Promise<UserType[]> => {
  try {
    const response = await axiosInstance.get(`${ENDPOINT_PATHS.operationsSafety.users}`)

    return response.data
  } catch (error) {
    console.log('Error fetching users:', error)
    throw error
  }
}

export const findingUserAssigning = async (findingId: string, userId: string): Promise<FindingType> => {
  try {
    const response = await axiosInstance.post(ENDPOINT_PATHS.operationsSafety.findingUserAssigning(findingId, userId))

    return response.data
  } catch (error) {
    console.error('Error assigning user for finding:', error)
    throw error
  }
}

export const findingDepartmentAssigning = async (findingId: string, departmentId: string): Promise<FindingType> => {
  try {
    const response = await axiosInstance.post(
      ENDPOINT_PATHS.operationsSafety.findingDepartmentAssigning(findingId, departmentId)
    )

    return response.data
  } catch (error) {
    console.error('Error assigning department for finding:', error)
    throw error
  }
}

export const findingCorrectApprove = async (findingId: string, signature: string): Promise<FindingType> => {
  try {
    const response = await axiosInstance.post(ENDPOINT_PATHS.operationsSafety.findingCorrectApprove(findingId), {
      signature
    })

    return response.data
  } catch (error) {
    console.error('Error approve correct for finding:', error)
    throw error
  }
}

export const findingCorrectReject = async (findingId: string, reason: string): Promise<FindingType> => {
  try {
    const response = await axiosInstance.post(ENDPOINT_PATHS.operationsSafety.findingCorrectReject(findingId), {
      reason
    })

    return response.data
  } catch (error) {
    console.error('Error reject correct for finding:', error)
    throw error
  }
}

export const findingComplete = async (
  findingId: string,
  signature: string,
  completionNote: string,
  completionNoteAr: string,
  attachment: {
    fileName: string
    fileUrl: string
    fileType: string
    fileSize: number
  }
): Promise<FindingType> => {
  try {
    const response = await axiosInstance.post(ENDPOINT_PATHS.operationsSafety.findingComplete(findingId), {
      signature,
      completionNote,
      completionNoteAr,
      attachment
    })

    return response.data
  } catch (error) {
    console.error('Error complete finding:', error)
    throw error
  }
}

export const inspectionClose = async (inspectionId: string, signature: string): Promise<FindingType> => {
  try {
    const response = await axiosInstance.post(ENDPOINT_PATHS.operationsSafety.inspectionClose(inspectionId), {
      signature
    })

    return response.data
  } catch (error) {
    console.error('Error close finding:', error)
    throw error
  }
}

export const getInspectionsStatistics = async (
  params: InspectionsStatisticsParams = {}
): Promise<InspectionStatsData> => {
  try {
    const response = await axiosInstance.get(`${ENDPOINT_PATHS.operationsSafety.inspectionsStatistics}`, {
      params
    })

    return response.data
  } catch (error) {
    console.log('Error fetching inspections statistics:', error)
    throw error
  }
}

export const InspectionsUpload = async (
  file: File
): Promise<{
  success: boolean
  fileUrl: string
  fileName: string
  fileSize: number
  fileType: string
  message: string
}> => {
  try {
    const formData = new FormData()

    formData.append('file', file)

    const response = await axiosInstance.post(ENDPOINT_PATHS.operationsSafety.inspectionsUpload, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })

    return response.data
  } catch (error) {
    console.error('Error inspection upload:', error)
    throw error
  }
}

export const AddUser = async (payload: Partial<AddUser>): Promise<UserType> => {
  try {
    const response = await axiosInstance.post(ENDPOINT_PATHS.operationsSafety.users, payload)

    return response.data
  } catch (error) {
    console.error('Error add user:', error)
    throw error
  }
}

// ---------------------------------------------------------------------------

export const getInspectionTypes = async (params: InspectionTypesParams = {}): Promise<InspectionTypesResponse> => {
  try {
    const response = await axiosInstance.get(`${ENDPOINT_PATHS.operationsSafety.inspectionTypesSettings}/paged`, {
      params
    })

    return response.data
  } catch (error) {
    console.log('Error fetching inspection types:', error)
    throw error
  }
}

export const addInspectionType = async (
  payload: Partial<InspectionTypesDataType>
): Promise<InspectionTypesDataType> => {
  try {
    const response = await axiosInstance.post(ENDPOINT_PATHS.operationsSafety.inspectionTypesSettings, payload)

    return response.data
  } catch (error) {
    console.error('Error adding inspection type:', error)
    throw error
  }
}

export const updateInspectionType = async (
  id: number,
  payload: Partial<InspectionTypesDataType>
): Promise<InspectionTypesDataType> => {
  try {
    const response = await axiosInstance.put(
      `${ENDPOINT_PATHS.operationsSafety.inspectionTypesSettings}/${id}`,
      payload
    )

    return response.data
  } catch (error) {
    console.error('Error updating inspection type:', error)
    throw error
  }
}

export const deleteInspectionType = async (id: number): Promise<void> => {
  try {
    await axiosInstance.delete(`${ENDPOINT_PATHS.operationsSafety.inspectionTypesSettings}/${id}`)
  } catch (error) {
    console.error('Error deleting inspection type:', error)
    throw error
  }
}

export const getInspectionChecklists = async (
  params: InspectionChecklistsParams = {}
): Promise<InspectionChecklistsResponse> => {
  try {
    const response = await axiosInstance.get(`${ENDPOINT_PATHS.operationsSafety.inspectionChecklistsSettings}/paged`, {
      params
    })

    return response.data
  } catch (error) {
    console.log('Error fetching inspection checklists:', error)
    throw error
  }
}

export const addInspectionChecklist = async (
  payload: Partial<InspectionChecklistsDataType>
): Promise<InspectionChecklistsDataType> => {
  try {
    const response = await axiosInstance.post(ENDPOINT_PATHS.operationsSafety.inspectionChecklistsSettings, payload)

    return response.data
  } catch (error) {
    console.error('Error adding inspection checklist:', error)
    throw error
  }
}

export const updateInspectionChecklist = async (
  id: string,
  payload: Partial<InspectionChecklistsDataType>
): Promise<InspectionChecklistsDataType> => {
  try {
    const response = await axiosInstance.put(
      `${ENDPOINT_PATHS.operationsSafety.inspectionChecklistsSettings}/${id}`,
      payload
    )

    return response.data
  } catch (error) {
    console.error('Error updating inspection checklist:', error)
    throw error
  }
}

export const deleteInspectionChecklist = async (id: string): Promise<void> => {
  try {
    await axiosInstance.delete(`${ENDPOINT_PATHS.operationsSafety.inspectionChecklistsSettings}/${id}`)
  } catch (error) {
    console.error('Error deleting inspection checklist:', error)
    throw error
  }
}

export const getInspectionChecklistItems = async (checklistId: string): Promise<InspectionChecklistItem[]> => {
  try {
    const response = await axiosInstance.get(
      `${ENDPOINT_PATHS.operationsSafety.inspectionChecklistsSettings}/${checklistId}/items`
    )

    return response.data
  } catch (error) {
    console.log('Error fetching inspection checklist items:', error)
    throw error
  }
}

export const addInspectionChecklistItem = async (
  payload: Partial<AddInspectionChecklistItemPayloadType>
): Promise<InspectionChecklistItem> => {
  try {
    const response = await axiosInstance.post(ENDPOINT_PATHS.operationsSafety.inspectionChecklistsItems, payload)

    return response.data
  } catch (error) {
    console.error('Error adding inspection checklist item:', error)
    throw error
  }
}

export const updateInspectionChecklistItem = async (
  payload: Partial<InspectionChecklistItem>
): Promise<InspectionChecklistItem> => {
  try {
    const response = await axiosInstance.put(
      `${ENDPOINT_PATHS.operationsSafety.inspectionChecklistsItems}/${payload.id}`,
      payload
    )

    return response.data
  } catch (error) {
    console.error('Error updating inspection checklist item:', error)
    throw error
  }
}

export const deleteInspectionChecklistItem = async (id: string): Promise<void> => {
  try {
    await axiosInstance.delete(`${ENDPOINT_PATHS.operationsSafety.inspectionChecklistsItems}/${id}`)
  } catch (error) {
    console.error('Error deleting inspection checklist item:', error)
    throw error
  }
}
