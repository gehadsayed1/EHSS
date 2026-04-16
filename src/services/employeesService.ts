import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import axiosInstance from '@/libs/axios'

export const getEmployees = async () => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.employees)

    return response.data?.items || []
  } catch (error) {
    console.error('Error fetching employees:', error)
    throw error
  }
}
