import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import axiosInstance from '@/libs/axios'
import type { Incident } from '@/types/incidents'

export const getIncidents = async (): Promise<Incident[]> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.incidents.list)

    return response.data
  } catch (error: any) {
    console.error('Error fetching incidents:', error)

    throw error
  }
}
