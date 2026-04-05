import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import axiosInstance from '@/libs/axios'

export const getRoles = async () => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.roles)

    return response.data
  } catch (error) {
    console.error('Error fetching roles:', error)
    throw error
  }
}
