import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import axiosInstance from '@/libs/axios'

export const getDepartments = async () => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.departments)


return response.data?.items || []
  } catch (error) {
    console.error('Error fetching departments:', error)
    throw error
  }
}

export const getSites = async () => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.sites)


return response.data?.items || []
  } catch (error) {
    console.error('Error fetching sites:', error)
    throw error
  }
}
