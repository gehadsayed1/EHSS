import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import axiosInstance from '@/libs/axios'

export interface WorkPermitsTypesParams {
  Page?: number
  PageSize?: number
  SearchTerm?: string
  isActive?: boolean
}

export interface WorkPermitsTypesRespone {
  items: WorkPermitsType[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export interface WorkPermitsType {
  id: number
  name: string
  nameAr: string
  description: string | null
  descriptionAr: string | null
  displayOrder: number
  isActive: boolean
}

export interface WorkPermitsTemplatesParams {
  Page?: number
  PageSize?: number
  SearchTerm?: string
  isActive?: boolean
}

export interface WorkPermitsTemplatesRespone {
  items: WorkPermitsTemplate[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export interface WorkPermitsTemplate {
  id: string
  name: string
  nameAr: string
  description: string
  descriptionAr: string
  permitTypes: WorkPermitsType[]
  formData: TemplateFormData
  requirements: TemplateRequirement[]
  isActive: boolean
  createdByName: string | null
  createdAt: string
}

export interface TemplateFormData {
  oxygenLevel: string
  flammableGas: string
  toxicGas: string
  hazards: Hazard[]
  entryConditions: EntryCondition[]
  ppe: string[]
}

export interface Hazard {
  name: string
  source: string
  severity: 'منخفض' | 'متوسط' | 'عالي' | string
  control: string
}

export interface EntryCondition {
  condition: string
  value: string
}

export interface TemplateRequirement {
  category: string
  categoryAr: string
  name: string
  nameAr: string
  displayOrder: number
}

export const getWorkPermitsTypes = async (params: WorkPermitsTypesParams = {}): Promise<WorkPermitsTypesRespone> => {
  try {
    const response = await axiosInstance.get(
      `${ENDPOINT_PATHS.operationsSafety.workPermits.workPermitsTypesSettings}/paged`,
      {
        params
      }
    )

    return response.data
  } catch (error) {
    console.log('Error fetching work permits types:', error)
    throw error
  }
}

export const addWorkPermitsType = async (payload: Partial<WorkPermitsType>): Promise<WorkPermitsType> => {
  try {
    const response = await axiosInstance.post(
      ENDPOINT_PATHS.operationsSafety.workPermits.workPermitsTypesSettings,
      payload
    )

    return response.data
  } catch (error) {
    console.error('Error adding work permits type:', error)
    throw error
  }
}

export const updateWorkPermitsType = async (
  id: number,
  payload: Partial<WorkPermitsType>
): Promise<WorkPermitsType> => {
  try {
    const response = await axiosInstance.put(
      `${ENDPOINT_PATHS.operationsSafety.workPermits.workPermitsTypesSettings}/${id}`,
      payload
    )

    return response.data
  } catch (error) {
    console.error('Error updating work permits type:', error)
    throw error
  }
}

export const deleteWorkPermitsType = async (id: number): Promise<void> => {
  try {
    await axiosInstance.delete(`${ENDPOINT_PATHS.operationsSafety.workPermits.workPermitsTypesSettings}/${id}`)
  } catch (error) {
    console.error('Error deleting work permits type:', error)
    throw error
  }
}

// --------------------------------------------------------------------------------------------------------

export const getWorkPermitsTemplates = async (
  params: WorkPermitsTemplatesParams = {}
): Promise<WorkPermitsTemplatesRespone> => {
  try {
    const response = await axiosInstance.get(
      `${ENDPOINT_PATHS.operationsSafety.workPermits.workPermitsTemplatesSettings}/paged`,
      {
        params
      }
    )

    return response.data
  } catch (error) {
    console.log('Error fetching work permits templates:', error)
    throw error
  }
}

export const addWorkPermitsTemplate = async (payload: Partial<WorkPermitsTemplate>): Promise<WorkPermitsTemplate> => {
  try {
    const response = await axiosInstance.post(
      ENDPOINT_PATHS.operationsSafety.workPermits.workPermitsTemplatesSettings,
      payload
    )

    return response.data
  } catch (error) {
    console.error('Error adding work permits template:', error)
    throw error
  }
}

export const updateWorkPermitsTemplate = async (
  id: number,
  payload: Partial<WorkPermitsTemplate>
): Promise<WorkPermitsTemplate> => {
  try {
    const response = await axiosInstance.put(
      `${ENDPOINT_PATHS.operationsSafety.workPermits.workPermitsTemplatesSettings}/${id}`,
      payload
    )

    return response.data
  } catch (error) {
    console.error('Error updating work permits template:', error)
    throw error
  }
}

export const deleteWorkPermitsTemplate = async (id: string): Promise<void> => {
  try {
    await axiosInstance.delete(`${ENDPOINT_PATHS.operationsSafety.workPermits.workPermitsTemplatesSettings}/${id}`)
  } catch (error) {
    console.error('Error deleting work permits template:', error)
    throw error
  }
}
