import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import type { TrainingSession, CreateSessionRequest, SessionStatus } from '@/types/training'
import type { GetProgramsParams, PagedResult } from './programs'

export type GetSessionsParams = GetProgramsParams & { 
  planId?: string
  status?: string
  programId?: string
}

export const getSessionsPaged = async (params: GetSessionsParams): Promise<PagedResult<TrainingSession>> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.training.sessions.base, {
      params: {
        Page: params.page,
        PageSize: params.pageSize,
        SearchTerm: params.searchTerm,
        PlanId: params.planId,
        ProgramId: params.programId,
        Status: params.status,
        SortBy: params.sortBy,
        SortOrder: params.sortOrder
      }
    })

    // If backend returns array instead of paged result, wrap it
    if (Array.isArray(response.data)) {
      return {
        items: response.data,
        totalCount: response.data.length,
        page: params.page || 1,
        pageSize: params.pageSize || 10,
        totalPages: 1,
        hasPreviousPage: false,
        hasNextPage: false
      }
    }

    return response.data
  } catch (error) {
    console.error('Error fetching training sessions:', error)
    throw error
  }
}

export const getSessionById = async (id: string): Promise<TrainingSession> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.training.sessions.byId(id))


return response.data
  } catch (error) {
    console.error(`Error fetching training session ${id}:`, error)
    throw error
  }
}

export const createSession = async (data: CreateSessionRequest): Promise<TrainingSession> => {
  try {
    const response = await axiosInstance.post(ENDPOINT_PATHS.training.sessions.base, data)


return response.data
  } catch (error) {
    console.error('Error creating training session:', error)
    throw error
  }
}

export const startSession = async (id: string): Promise<void> => {
  try {
    await axiosInstance.post(ENDPOINT_PATHS.training.sessions.start(id))
  } catch (error) {
    console.error(`Error starting session ${id}:`, error)
    throw error
  }
}

export const endSession = async (id: string): Promise<void> => {
  try {
    await axiosInstance.post(ENDPOINT_PATHS.training.sessions.end(id))
  } catch (error) {
    console.error(`Error ending session ${id}:`, error)
    throw error
  }
}

export const updateSession = async (id: string, data: Partial<CreateSessionRequest>): Promise<TrainingSession> => {
  try {
    const response = await axiosInstance.put(ENDPOINT_PATHS.training.sessions.byId(id), data)

    
return response.data
  } catch (error) {
    console.error(`Error updating session ${id}:`, error)
    throw error
  }
}

export const deleteSession = async (id: string): Promise<void> => {
  try {
    await axiosInstance.delete(ENDPOINT_PATHS.training.sessions.byId(id))
  } catch (error) {
    console.error(`Error deleting session ${id}:`, error)
    throw error
  }
}
