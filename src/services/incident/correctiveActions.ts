import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import type { CorrectiveAction, CorrectiveActionPagedResponse } from '@/types/incidents'

export const getCorrectiveActions = async ({
  incidentId,
  investigationTaskId,
  page = 1,
  pageSize = 10,
  searchTerm,
  status
}: {
  incidentId?: string
  investigationTaskId?: string
  page?: number
  pageSize?: number
  searchTerm?: string
  status?: string
}): Promise<CorrectiveActionPagedResponse | CorrectiveAction[]> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.incidents.correctiveActionsPaged, {
      params: { incidentId, investigationTaskId, page, pageSize, searchTerm: searchTerm || undefined, status: status || undefined }
    })

    return response.data
  } catch (error) {
    console.error('Error fetching corrective actions:', error)
    throw error
  }
}

export const getUserCorrectiveActions = async (params: {
  userId?: string
  departmentId?: string
  page?: number
  pageSize?: number
  sortOrder?: string
  searchTerm?: string
  status?: number
}): Promise<CorrectiveActionPagedResponse> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.incidents.listCorrectiveIncidentsActions, {
      params
    })

    return response.data
  } catch (error) {
    console.error('Error fetching user corrective actions:', error)
    throw error
  }
}

export type CreateCorrectiveActionPayload = {
  investigationTaskId: string
  description: string
  descriptionAr?: string
  actionType: number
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

export const updateCorrectiveAction = async (
  id: string,
  payload: Partial<CreateCorrectiveActionPayload>
): Promise<CorrectiveAction> => {
  const response = await axiosInstance.put(ENDPOINT_PATHS.incidents.correctiveActionById.replace('{id}', id), payload)

  return response.data
}

export const deleteCorrectiveAction = async (id: string): Promise<void> => {
  await axiosInstance.delete(ENDPOINT_PATHS.incidents.correctiveActionById.replace('{id}', id))
}

export const getIncidentCorrectiveActions = async (incidentId: string): Promise<any[]> => {
  try {
    const incidentResponse = await axiosInstance.get(ENDPOINT_PATHS.incidents.details.replace('{id}', incidentId))
    const incident = incidentResponse.data
    const investigationIds: string[] = (incident.investigations || []).map((inv: any) => inv.id)

    if (investigationIds.length === 0) return []

    const results = await Promise.all(
      investigationIds.map(async (invId: string) => {
        try {
          const invResponse = await axiosInstance.get(`/Incident/investigations/${invId}`)

          return invResponse.data.correctiveActions || []
        } catch {
          return []
        }
      })
    )

    return results.flat()
  } catch (error) {
    console.error('Error fetching incident corrective actions:', error)

    return []
  }
}

export type UpdateCorrectiveActionSimplePayload = {
  id: string
  description: string
  descriptionAr: string
  dueDate: string
  priority: number
}

export const updateCorrectiveActionSimple = async (
  id: string,
  payload: UpdateCorrectiveActionSimplePayload
): Promise<void> => {
  await axiosInstance.put(ENDPOINT_PATHS.incidents.correctiveActionById.replace('{id}', id), payload)
}

export const completeCorrectiveAction = async (
  id: string,
  payload: { completionSignature: string; id?: string; actionNumber?: string }
): Promise<void> => {
  await axiosInstance.post(ENDPOINT_PATHS.incidents.correctiveActionComplete.replace('{id}', id), {
    ...payload,
    actionId: id,
    correctiveActionId: id
  })
}

export const approveCorrectiveAction = async (id: string, payload: { id: string; actionNumber: string }): Promise<void> => {
  await axiosInstance.post(ENDPOINT_PATHS.incidents.correctiveActionApprove.replace('{id}', id), {
    ...payload,
    actionId: id,
    correctiveActionId: id
  })
}

export const generateCorrectiveActionNumber = async (): Promise<{ number: string }> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.incidents.correctiveActionGenerateNumber)

  return response.data
}

export const uploadActionAttachments = async (actionId: string, files: File[]): Promise<void> => {
  if (!actionId) {
    console.error('uploadActionAttachments: actionId is missing')
    throw new Error('Action ID is required for upload')
  }

  try {
    const uploadPromises = files.map(file => {
      const formData = new FormData()

      formData.append('File', file) // Trying title case 'File' as seen in documentLibraryService

      const url = ENDPOINT_PATHS.incidents.correctiveActionAttachments.replace('{actionId}', actionId)

      console.log(`Uploading to: ${url}`)

      return axiosInstance.post(url, formData, {
        headers: {
          'Content-Type': undefined
        }
      })
    })

    await Promise.all(uploadPromises)
  } catch (error: any) {
    console.error('Failed to upload CAPA attachments:', error?.response?.data || error.message)
    throw error
  }
}

export const getActionAttachments = async (actionId: string): Promise<any[]> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.incidents.correctiveActionAttachments.replace('{actionId}', actionId))

    return response.data
  } catch (error) {
    console.error('Error fetching CAPA attachments:', error)
    throw error
  }
}

export const deleteActionAttachment = async (actionId: string, attachmentId: string): Promise<void> => {
  await axiosInstance.delete(
    ENDPOINT_PATHS.incidents.correctiveActionAttachmentDelete.replace('{attachmentId}', attachmentId)
  )
}
