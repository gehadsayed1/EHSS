import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import type { Witness, WitnessPayload } from '@/types/incidents'

export const getWitnesses = async (
  incidentId: string,
  page: number = 1,
  pageSize: number = 10
): Promise<{ items: Witness[]; totalCount: number }> => {
  try {
    const response = await axiosInstance.get(
      ENDPOINT_PATHS.incidents.witnessesPaged.replace('{incidentId}', incidentId),
      { params: { page, pageSize } }
    )

    return { items: response.data?.items || [], totalCount: response.data?.totalCount || 0 }
  } catch (error) {
    console.error('Error fetching witnesses:', error)
    throw error
  }
}

export const createWitness = async (incidentId: string, data: WitnessPayload): Promise<void> => {
  try {
    await axiosInstance.post(ENDPOINT_PATHS.incidents.witnesses.replace('{incidentId}', incidentId), data)
  } catch (error) {
    console.error('Error creating witness:', error)
    throw error
  }
}

export const updateWitness = async (id: string, data: WitnessPayload): Promise<void> => {
  try {
    await axiosInstance.put(ENDPOINT_PATHS.incidents.witnessById.replace('{id}', id), data)
  } catch (error) {
    console.error('Error updating witness:', error)
    throw error
  }
}

export const deleteWitness = async (id: string): Promise<void> => {
  try {
    await axiosInstance.delete(ENDPOINT_PATHS.incidents.witnessById.replace('{id}', id))
  } catch (error) {
    console.error('Error deleting witness:', error)
    throw error
  }
}
