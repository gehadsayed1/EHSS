import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import type { TrainingPlan } from '@/types/training'
import type { PagedResult } from './programs'

export interface GetPlansParams {
  page?: number
  pageSize?: number
  searchTerm?: string
  sortBy?: string
  sortOrder?: string
  year?: number | string
}

/** GET /Training/plans — list for dropdowns (non-paged). */
export const getPlansList = async (): Promise<TrainingPlan[]> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.training.plans.base)
    const data = response.data
    if (Array.isArray(data)) return data
    if (data?.items && Array.isArray(data.items)) return data.items
    return []
  } catch (error) {
    console.error('Error fetching training plans list:', error)
    throw error
  }
}

export const getPlansPaged = async (params: GetPlansParams): Promise<PagedResult<TrainingPlan>> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.training.plans.paged, {
      params: {
        Page: params.page,
        PageSize: params.pageSize,
        SearchTerm: params.searchTerm,
        SortBy: params.sortBy,
        SortOrder: params.sortOrder,
        year: params.year
      }
    })


return response.data
  } catch (error) {
    console.error('Error fetching training plans:', error)
    throw error
  }
}

export const createPlan = async (data: any): Promise<TrainingPlan> => {
  try {
    const response = await axiosInstance.post(ENDPOINT_PATHS.training.plans.base, data)


return response.data
  } catch (error) {
    console.error('Error creating training plan:', error)
    throw error
  }
}

export const updatePlan = async (id: string, data: any): Promise<TrainingPlan> => {
  try {
    const response = await axiosInstance.put(ENDPOINT_PATHS.training.plans.byId(id), data)

    
return response.data
  } catch (error) {
    console.error(`Error updating training plan ${id}:`, error)
    throw error
  }
}

export const deletePlan = async (id: string): Promise<void> => {
  try {
    await axiosInstance.delete(ENDPOINT_PATHS.training.plans.byId(id))
  } catch (error) {
    console.error(`Error deleting training plan ${id}:`, error)
    throw error
  }
}
