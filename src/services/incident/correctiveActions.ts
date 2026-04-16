import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import type { CorrectiveAction, CorrectiveActionPagedResponse } from '@/types/incidents'

export const getCorrectiveActions = async ({
  incidentId,
  investigationTaskId,
  page = 1,
  pageSize = 10
}: {
  incidentId?: string
  investigationTaskId?: string
  page?: number
  pageSize?: number
}): Promise<CorrectiveActionPagedResponse | CorrectiveAction[]> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.incidents.correctiveActions, {
      params: { incidentId, investigationTaskId, page, pageSize }
    })

    return response.data
  } catch (error) {
    console.error('Error fetching corrective actions:', error)
    throw error
  }
}

export type CreateCorrectiveActionPayload = {
  incidentId: string
  investigationTaskId?: string | null
  description: string
  descriptionAr?: string
  actionType: number
  assignmentType: 'User' | 'Department'
  assignedToUserId?: string | null
  assignedToDepartmentId?: string | null
  dueDate: string
  priority: number
}

export const createCorrectiveAction = async (
  payload: CreateCorrectiveActionPayload
): Promise<CorrectiveAction> => {
  const response = await axiosInstance.post(ENDPOINT_PATHS.incidents.correctiveActions, payload)

  return response.data
}
