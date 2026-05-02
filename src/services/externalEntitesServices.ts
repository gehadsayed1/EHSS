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

/** GET /ExternalEntities — external trainers / providers for training sessions. */
export const getExternalEntitiesAll = async () => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.externalEntitiesAll)
    const data = response.data
    if (Array.isArray(data)) return data
    if (data?.items && Array.isArray(data.items)) return data.items
    return []
  } catch (error) {
    console.error('Error fetching ExternalEntities (all):', error)
    throw error
  }
}
