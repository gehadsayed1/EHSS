import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import type { UsersType } from '@/types/apps/userTypes'
import type { PagedResult } from '@/types/incidents/paged'

export type GetUsersParams = {
  page?: number
  pageSize?: number
  searchTerm?: string
}

export const getUsersPaged = async (params: GetUsersParams): Promise<PagedResult<UsersType>> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.users.paged, {
      params: {
        Page: params.page || 1,
        PageSize: params.pageSize || 10,
        SearchTerm: params.searchTerm
      }
    })

    return response.data
  } catch (error) {
    console.error('Error fetching paged users:', error)
    throw error
  }
}

export const createUser = async (data: any): Promise<any> => {
  try {
    const response = await axiosInstance.post(ENDPOINT_PATHS.auth.register, data)

    return response.data
  } catch (error) {
    console.error('Error creating user:', error)
    throw error
  }
}
 