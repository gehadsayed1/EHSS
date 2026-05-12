import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import type { TrainingSession, CreateSessionRequest, UpdateSessionRequest } from '@/types/training'
import type { GetProgramsParams, PagedResult } from './programs'

export type GetSessionsParams = GetProgramsParams & {
  planId?: string
  status?: string
  programId?: string
  employeeId?: string
}

export const getSessionsPaged = async (params: GetSessionsParams): Promise<PagedResult<TrainingSession>> => {
  try {
    const query: Record<string, string | number | undefined> = {
      Page: params.page,
      PageSize: params.pageSize,
      SearchTerm: params.searchTerm,
      Status: params.status,
      SortBy: params.sortBy,
      SortOrder: params.sortOrder
    }
    if (params.programId) query.programId = params.programId
    if (params.planId) query.planId = params.planId
    if (params.employeeId) query.employeeId = params.employeeId

    const response = await axiosInstance.get(ENDPOINT_PATHS.training.sessions.paged, {
      params: query
    })

    if (Array.isArray(response.data)) {
      return {
        items: response.data,
        totalCount: response.data.length,
        page: params.page || 1,
        pageSize: params.pageSize || 10,
        pageCount: 1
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

/** API expects `application/json` body as a JSON string (quoted ISO-8601), e.g. `"2026-05-03T11:54:52.224Z"`. */
const sessionActionTimestampJsonBody = () => JSON.stringify(new Date().toISOString())

export const startSession = async (id: string): Promise<void> => {
  try {
    await axiosInstance.post(ENDPOINT_PATHS.training.sessions.start(id), sessionActionTimestampJsonBody())
  } catch (error) {
    console.error(`Error starting session ${id}:`, error)
    throw error
  }
}

export const endSession = async (id: string): Promise<void> => {
  try {
    await axiosInstance.post(ENDPOINT_PATHS.training.sessions.end(id), sessionActionTimestampJsonBody())
  } catch (error) {
    console.error(`Error ending session ${id}:`, error)
    throw error
  }
}

export const updateSession = async (id: string, data: UpdateSessionRequest): Promise<TrainingSession> => {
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
