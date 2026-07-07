import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

const EP = ENDPOINT_PATHS.observation

export async function generateObservationNumber(): Promise<{ number: string }> {
  const response = await axiosInstance.get<{ number: string }>(EP.generateNumber)

  
return response.data
}

export async function getObservationById(id: string) {
  const response = await axiosInstance.get(EP.detail(id))

  
return response.data
}

export async function fetchObservationsPagedClient(params: Record<string, any> = {}): Promise<any> {
  const response = await axiosInstance.get(EP.listPaged, { params })
  return response.data
}
