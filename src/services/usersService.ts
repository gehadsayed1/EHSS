import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import axiosInstance from '@/libs/axios'

export interface User {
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

export const getUsers = async (): Promise<User[]> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.users.users)
    return response.data?.data || response.data || []
  } catch (error) {
    console.error('Error fetching users:', error)
    throw error
  }
}

export const getTrainingCoordinatorUsers = async (): Promise<User[]> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.users.trainingCoordinators)
    // Response shape: { role, count, users: [...] } or plain array
    return response.data?.users || response.data?.data || response.data || []
  } catch (error) {
    console.error('Error fetching training coordinator users:', error)
    throw error
  }
}
