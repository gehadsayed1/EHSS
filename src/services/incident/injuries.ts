import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import type { Injury, InjuryPayload } from '@/types/incidents'

export const getInjuries = async (incidentId: string): Promise<Injury[]> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.incidents.injuries.replace('{incidentId}', incidentId))


return response.data
  } catch (error) {
    console.error('Error fetching injuries:', error)
    throw error
  }
}

export const createInjury = async (incidentId: string, data: InjuryPayload): Promise<void> => {
  try {
    await axiosInstance.post(ENDPOINT_PATHS.incidents.injuries.replace('{incidentId}', incidentId), data)
  } catch (error) {
    console.error('Error creating injury:', error)
    throw error
  }
}

export const updateInjury = async (id: string, data: InjuryPayload): Promise<void> => {
  try {
    await axiosInstance.put(ENDPOINT_PATHS.incidents.injuryById.replace('{id}', id), data)
  } catch (error) {
    console.error('Error updating injury:', error)
    throw error
  }
}

export const deleteInjury = async (id: string): Promise<void> => {
  try {
    await axiosInstance.delete(ENDPOINT_PATHS.incidents.injuryById.replace('{id}', id))
  } catch (error) {
    console.error('Error deleting injury:', error)
    throw error
  }
}
