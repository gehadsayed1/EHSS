import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

const EP = ENDPOINT_PATHS.task

export async function generateTaskNumber(): Promise<{ number: string }> {
  const response = await axiosInstance.get<{ number: string }>(EP.generateNumber)

  
return response.data
}

export async function getTaskById(id: string) {
  const response = await axiosInstance.get(EP.detail(id))

  
return response.data
}
