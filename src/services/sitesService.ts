import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import axiosInstance from '@/libs/axios'

export interface Site {
  id: string
  name: string
  nameAr: string
  location: string
  latitude: string
  longitude: string
  address: string
  addressAr: string
  isActive: boolean
  usersCount: number
  createdAt: string
}

export const getSites = async (): Promise<Site[]> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.sites)
    // Handle paginated response structure
    return response.data?.items || response.data?.data || response.data || []
  } catch (error) {
    console.error('Error fetching sites:', error)
    throw error
  }
}
