import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import axiosInstance from '@/libs/axios'

export interface InspectionsParams {
  Page?: number
  PageSize?: number
  SearchTerm?: string
  inspectorId?: string
  from?: string
  to?: string
}

export interface InspectionsResponse {
  items: InspectionDataType[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

interface InspectionResult {
  id: string
  inspectionItemId: string
  value: string
  isCompliant: boolean
  note: string | null
  noteAr: string | null
  imageUrl: string | null
  createdAt: string
}

export interface InspectionDataType {
  id: string
  inspectionNumber: string
  templateId: string
  templateName: string
  location: string
  locationAr: string
  departmentId: string
  departmentName: string
  inspectorId: string
  inspectorName: string
  scheduledDate: string
  startTime: string
  endTime: string | null
  status: number
  statusName: string
  statusNameAr: string
  statusColor: string
  isInspectorSigned: boolean
  results: InspectionResult[]
  findings: any[]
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
  users: InspectorType[]
}

export interface InspectorType {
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
