import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import axiosInstance from '@/libs/axios'

export const getExternalEntities = async () => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.externalEntities)

    return response.data?.items || []
  } catch (error) {
    console.error('Error fetching ExternalEntities:', error)
    throw error
  }
}
