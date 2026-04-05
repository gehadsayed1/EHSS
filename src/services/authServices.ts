import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import axiosInstance from '@/libs/axios'

export interface RegisterPayload {
  email: string
  password: string
  fullName: string
  fullNameAr: string
  gender: string
  departmentId: string | number
  employeeId?: string | number | null
  roles: string[]
}

export const registerUser = async (payload: RegisterPayload) => {
  const response = await axiosInstance.post(ENDPOINT_PATHS.auth.register, payload)

  return response.data
}
