import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import type {
  InvestigationPayload,
  RootCauseAnalysis,
  InterviewItem,
  InterviewPayload,
  FieldInvestigationPayload,
  InvestigationDetails
} from '@/types/incidents'

export const getInvestigationRootCauses = async (taskId: string): Promise<RootCauseAnalysis[]> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.incidents.rcaRootCauses.replace('{taskId}', taskId))

    return response.data
  } catch (error) {
    console.error('Error fetching RCA:', error)
    throw error
  }
}

export const addInvestigationRootCause = async (taskId: string, data: RootCauseAnalysis): Promise<void> => {
  try {
    // Some APIs might require taskId inside the body as well for validation
    await axiosInstance.post(ENDPOINT_PATHS.incidents.rcaRootCauses.replace('{taskId}', taskId), data)
  } catch (error) {
    console.error('Error adding RCA:', error)
    throw error
  }
}

export const updateInvestigationRootCause = async (id: string, data: RootCauseAnalysis): Promise<void> => {
  try {
    // Note: Update usually happens via PUT to /Incident/root-causes/{id} or similar
    // Since I don't have the exact endpoint for Update, I'll follow the pattern
    await axiosInstance.put(`/Incident/root-causes/${id}`, data)
  } catch (error) {
    console.error('Error updating RCA:', error)
    throw error
  }
}

export const deleteInvestigationRootCause = async (id: string): Promise<void> => {
  try {
    await axiosInstance.delete(`/Incident/root-causes/${id}`)
  } catch (error) {
    console.error('Error deleting RCA:', error)
    throw error
  }
}

export const getInvestigations = async ({
  incidentId,
  status,
  page = 1,
  pageSize = 10
}: {
  incidentId: string
  status?: string
  page?: number
  pageSize?: number
}) => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.incidents.investigationsPaged, {
      params: { incidentId, status, page, pageSize }
    })

    return response.data
  } catch (error) {
    console.error('Error fetching investigations:', error)
    throw error
  }
}

export const decideInvestigation = async (
  id: string,
  data: { incidentId: string; requiresInvestigation: boolean; decisionJustification: string }
): Promise<void> => {
  try {
    await axiosInstance.post(ENDPOINT_PATHS.incidents.decideInvestigation.replace('{id}', id), data)
  } catch (error) {
    console.error('Error deciding investigation:', error)
    throw error
  }
}

export const createInvestigation = async (data: InvestigationPayload): Promise<void> => {
  try {
    await axiosInstance.post(ENDPOINT_PATHS.incidents.investigations, data)
  } catch (error) {
    console.error('Error creating investigation:', error)
    throw error
  }
}

export const getInvestigationInterview = async (taskId: string): Promise<InterviewItem[]> => {
  try {
    const response = await axiosInstance.get(
      ENDPOINT_PATHS.incidents.investigationInterview.replace('{taskId}', taskId)
    )

    return response.data
  } catch (error) {
    console.error('Error fetching interview data:', error)
    throw error
  }
}

export const saveInvestigationInterview = async (taskId: string, payload: InterviewPayload): Promise<void> => {
  try {
    await axiosInstance.post(ENDPOINT_PATHS.incidents.investigationInterview.replace('{taskId}', taskId), payload)
  } catch (error) {
    console.error('Error saving interview data:', error)
    throw error
  }
}

export const getInvestigationById = async (id: string): Promise<InvestigationDetails> => {
  try {
    const response = await axiosInstance.get(`/Incident/investigations/${id}`)

    return response.data
  } catch (error) {
    console.error('Error fetching investigation by id:', error)
    throw error
  }
}

export const saveFieldInvestigation = async (taskId: string, payload: FieldInvestigationPayload): Promise<void> => {
  try {
    await axiosInstance.post(ENDPOINT_PATHS.incidents.fieldInvestigation.replace('{id}', taskId), payload)
  } catch (error) {
    console.error('Error saving field investigation:', error)
    throw error
  }
}

export const uploadInvestigationAttachments = async (taskId: string, files: File[], description?: string): Promise<void> => {
  try {
    const uploadPromises = files.map(file => {
      const formData = new FormData()

      formData.append('File', file)

      return axiosInstance.post(ENDPOINT_PATHS.incidents.fieldAttachments.replace('{id}', taskId), formData, {
        params: { Description: description },
        headers: { 'Content-Type': undefined }
      })
    })

    await Promise.all(uploadPromises)
  } catch (error: any) {
    console.error('Failed to upload investigation attachments:', error?.message || 'Upload failed')
    throw error
  }
}

export const deleteInvestigationAttachment = async (attachmentId: string): Promise<void> => {
  try {
    // Using the generic attachment delete endpoint as indicated in Swagger discovery
    await axiosInstance.delete(ENDPOINT_PATHS.incidents.attachmentDelete.replace('{attachmentId}', attachmentId))
  } catch (error) {
    console.error('Error deleting investigation attachment:', error)
    throw error
  }
}

export const getInvestigationAttachments = async (taskId: string): Promise<any[]> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.incidents.fieldAttachments.replace('{id}', taskId))

    return response.data
  } catch (error) {
    console.error('Error fetching attachments:', error)
    throw error
  }
}
