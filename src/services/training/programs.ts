import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import {
  type ProgramStatus,
  type TrainingProgram,
  type CreateProgramRequest,
  type UpdateProgramRequest,
  programCategoryToApiNumber,
  programDeliveryToApiNumber
} from '@/types/training'

export interface GetProgramsParams {
  page?: number
  pageSize?: number
  searchTerm?: string
  status?: string | number
  category?: string | number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface PagedResult<T> {
  items: T[]
  totalCount: number
  pageCount: number
  page: number
  pageSize: number
}

/** GET /Training/programs — list for dropdowns (non-paged). */
export const getProgramsList = async (): Promise<TrainingProgram[]> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.training.programs.base)
    const data = response.data
    if (Array.isArray(data)) return data
    if (data?.items && Array.isArray(data.items)) return data.items
    return []
  } catch (error) {
    console.error('Error fetching training programs list:', error)
    throw error
  }
}

export const getProgramsPaged = async (params: GetProgramsParams): Promise<PagedResult<TrainingProgram>> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.training.programs.paged, {
      params: {
        Page: params.page,
        PageSize: params.pageSize,
        SearchTerm: params.searchTerm,
        status: params.status,
        category: params.category,
        SortBy: params.sortBy,
        SortOrder: params.sortOrder
      }
    })
    return response.data
  } catch (error) {
    console.error('Error fetching training programs:', error)
    throw error
  }
}

export const getProgramById = async (id: string): Promise<TrainingProgram> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.training.programs.byId(id))
    return response.data
  } catch (error) {
    console.error(`Error fetching training program ${id}:`, error)
    throw error
  }
}

/** Swagger: flat JSON body, camelCase; `category` / `deliveryType` are int enums. */
function buildCreateProgramBody(data: CreateProgramRequest): Record<string, unknown> {
  return {
    name: data.name,
    nameAr: data.nameAr,
    category: programCategoryToApiNumber(data.category),
    deliveryType: programDeliveryToApiNumber(data.deliveryType),
    objective: data.objective,
    objectiveAr: data.objectiveAr,
    durationHours: data.durationHours,
    hasPreTest: data.hasPreTest,
    hasPostTest: data.hasPostTest,
    passingScore: data.passingScore,
    targetDepartmentId: data.targetDepartmentId ?? null,
    providerId: data.providerId ?? null
  }
}

function buildUpdateProgramBody(data: UpdateProgramRequest): Record<string, unknown> {
  const m: Record<string, unknown> = {}
  if (data.id !== undefined) m.id = data.id
  if (data.programNumber !== undefined) m.programNumber = data.programNumber
  if (data.name !== undefined) m.name = data.name
  if (data.nameAr !== undefined) m.nameAr = data.nameAr
  if (data.category !== undefined) m.category = programCategoryToApiNumber(data.category)
  if (data.deliveryType !== undefined) m.deliveryType = programDeliveryToApiNumber(data.deliveryType)
  if (data.objective !== undefined) m.objective = data.objective
  if (data.objectiveAr !== undefined) m.objectiveAr = data.objectiveAr
  if (data.durationHours !== undefined) m.durationHours = data.durationHours
  if (data.hasPreTest !== undefined) m.hasPreTest = data.hasPreTest
  if (data.hasPostTest !== undefined) m.hasPostTest = data.hasPostTest
  if (data.passingScore !== undefined) m.passingScore = data.passingScore
  if (data.status !== undefined) m.status = data.status
  if (data.targetDepartmentId !== undefined) m.targetDepartmentId = data.targetDepartmentId
  if (data.providerId !== undefined) m.providerId = data.providerId
  return m
}

export const createProgram = async (data: CreateProgramRequest): Promise<TrainingProgram> => {
  try {
    const response = await axiosInstance.post(
      ENDPOINT_PATHS.training.programs.base,
      buildCreateProgramBody(data)
    )
    return response.data
  } catch (error) {
    console.error('Error creating training program:', error)
    throw error
  }
}

export const updateProgram = async (id: string, data: UpdateProgramRequest): Promise<TrainingProgram> => {
  try {
    const response = await axiosInstance.put(
      ENDPOINT_PATHS.training.programs.byId(id),
      buildUpdateProgramBody(data)
    )
    return response.data
  } catch (error) {
    console.error(`Error updating training program ${id}:`, error)
    throw error
  }
}

export const updateProgramStatus = async (id: string, status: ProgramStatus): Promise<void> => {
  try {
    await axiosInstance.put(ENDPOINT_PATHS.training.programs.updateStatus(id), { status })
  } catch (error) {
    console.error(`Error updating program status ${id}:`, error)
    throw error
  }
}

export const deleteProgram = async (id: string): Promise<void> => {
  try {
    await axiosInstance.delete(ENDPOINT_PATHS.training.programs.byId(id))
  } catch (error) {
    console.error(`Error deleting training program ${id}:`, error)
    throw error
  }
}

export const toggleProgramStatus = async (id: string, isActive: boolean): Promise<void> => {
  try {
    await axiosInstance.patch(`${ENDPOINT_PATHS.training.programs.toggle(id)}?isActive=${isActive}`)
  } catch (error) {
    console.error(`Error toggling training program status ${id}:`, error)
    throw error
  }
}

