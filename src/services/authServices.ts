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
  const response = await axiosInstance.post('/api/Auth/register', payload)

  return response.data
}
