import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import type { UsersType } from '@/types/apps/userTypes'
import type { PagedResult } from '@/types/incidents/paged'

export interface CreateUserModel {
  email: string
  password: string
  fullName: string
  fullNameAr?: string | null
  departmentId?: string | null
  siteId?: string | null
  jobTitle?: string | null
  jobTitleAr?: string | null
  employeeId?: string | null
  gender?: number | null
  phoneNumber?: string | null
  phoneNumber2?: string | null
  preferredLanguage?: string | null
  isActive?: boolean
  roles?: string[] | null
}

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

export const getUserWithId = async (userId: any): Promise<any> => {
  try {
    const response = await axiosInstance.get(`${ENDPOINT_PATHS.users.users}/${userId}`)

    return response.data
  } catch (error) {
    console.error('Error creating user:', error)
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

export const updateUser = async (userId: any, data: any): Promise<any> => {
  try {
    const response = await axiosInstance.put(`${ENDPOINT_PATHS.users.users}/${userId}`, { id: userId, ...data })

    return response.data
  } catch (error) {
    console.error('Error Updating user:', error)
    throw error
  }
}

export const changeUserPassword = async (userId: any, data: any): Promise<any> => {
  try {
    const response = await axiosInstance.post(`${ENDPOINT_PATHS.users.users}/${userId}/change-password`, {
      userId: userId,
      ...data
    })

    return response.data
  } catch (error) {
    console.error('Error Changing user password:', error)
    throw error
  }
}

export const adminCreateUser = async (data: CreateUserModel): Promise<any> => {
  try {
    const response = await axiosInstance.post(ENDPOINT_PATHS.users.create, data)

    return response.data
  } catch (error) {
    console.error('Error creating user via admin:', error)
    throw error
  }
}

export const deleteUser = async (userId: any): Promise<any> => {
  try {
    const response = await axiosInstance.delete(`${ENDPOINT_PATHS.users.users}/${userId}`)

    return response.data
  } catch (error) {
    console.error('Error Deleting User:', error)
    throw error
  }
}
