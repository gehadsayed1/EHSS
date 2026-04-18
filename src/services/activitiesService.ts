import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

export interface Activity {
  id: number
  code: string
  name: string
  nameAr: string
  description: string | null
  descriptionAr: string | null
  displayOrder: number
  isActive: boolean
  createdAt: string
}

export const getActivities = async (): Promise<Activity[]> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.lookup.activities)
  return response.data ?? []
}
