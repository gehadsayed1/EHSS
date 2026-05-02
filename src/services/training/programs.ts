import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import type { TrainingProgram, CreateProgramRequest, ProgramStatus } from '@/types/training'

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

export const createProgram = async (data: CreateProgramRequest): Promise<TrainingProgram> => {
  try {
    const response = await axiosInstance.post(ENDPOINT_PATHS.training.programs.base, data)
    return response.data
  } catch (error) {
    console.error('Error creating training program:', error)
    throw error
  }
}

export const updateProgram = async (id: string, data: Partial<CreateProgramRequest>): Promise<TrainingProgram> => {
  try {
    const response = await axiosInstance.put(ENDPOINT_PATHS.training.programs.byId(id), data)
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

