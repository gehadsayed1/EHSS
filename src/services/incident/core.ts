import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import { mapIncidentToListItem } from '@/utils/mappers/incidents.mapper'
import type {
  Incident,
  GetIncidentsParams,
  PagedResult,
  IncidentListItem,
  IncidentStatistics,
  IncidentDetails,
  IncidentAttachment,
  IncidentAttachmentPagedResult,
  GetIncidentAttachmentsParams
} from '@/types/incidents'

export const getIncidentStatistics = async (): Promise<IncidentStatistics> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.incidents.statistics)


return response.data
  } catch (error) {
    console.error('Error fetching incident statistics:', error)
    throw error
  }
}

export const getIncidentsPaged = async (params: GetIncidentsParams): Promise<PagedResult<IncidentListItem>> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.incidents.incident, {
      params: {
        Page: params.page,
        PageSize: params.pageSize,
        SearchTerm: params.searchTerm,
        Status: params.status,
        Type: params.type,
        From: params.from,
        To: params.to,
        SortBy: params.sortBy,
        SortOrder: params.sortOrder
      }
    })

    const { items, ...meta } = response.data

    return {
      items: (items as Incident[]).map(mapIncidentToListItem),
      ...meta
    }
  } catch (error) {
    console.error('Error fetching paged incidents:', error)
    throw error
  }
}

export const getIncidents = async (): Promise<Incident[]> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.incidents.incident)


return response.data
  } catch (error) {
    console.error('Error fetching incidents:', error)
    throw error
  }
}

export const createIncident = async (data: any): Promise<Incident> => {
  try {
    const response = await axiosInstance.post(ENDPOINT_PATHS.incidents.create, data)


return response.data
  } catch (error) {
    console.error('Error creating incident:', error)
    throw error
  }
}

export const updateIncidentStatus = async (id: string, status: string): Promise<void> => {
  try {
    await axiosInstance.patch(`${ENDPOINT_PATHS.incidents.updateStatus.replace('{id}', id)}`, { status })
  } catch (error) {
    console.error('Error updating incident status:', error)
    throw error
  }
}

export const getIncidentById = async (id: string): Promise<IncidentDetails> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.incidents.details.replace('{id}', id))


return response.data
  } catch (error) {
    console.error('Error fetching incident details:', error)
    throw error
  }
}

export const updateIncidentDetails = async (id: string, data: Partial<IncidentDetails>): Promise<void> => {
  try {
    const formattedData = {
      ...data,
      id,
      causes: data.causes,
      initialCauses: data.initialCauses
    }

    await axiosInstance.put(ENDPOINT_PATHS.incidents.update.replace('{id}', id), formattedData)
  } catch (error) {
    console.error('Error updating incident:', error)
    throw error
  }
}

export const assignOfficer = async (incidentId: string, officerId: string): Promise<void> => {
  try {
    const url = ENDPOINT_PATHS.incidents.assignOfficer
      .replace('{id}', incidentId)
      .replace('{officerId}', officerId)

    await axiosInstance.post(url)
  } catch (error) {
    console.error('Error assigning officer:', error)
    throw error
  }
}

export const closeIncident = async (id: string, incidentNumber: string, notes: string, lessonsLearned: string, signature: string): Promise<void> => {
  try {
    await axiosInstance.post(ENDPOINT_PATHS.incidents.close.replace('{id}', id), {
      incidentId: id,
      incidentNumber,
      notes,
      lessonsLearned,
      signature
    })
  } catch (error) {
    console.error('Error closing incident:', error)
    throw error
  }
}

export type ExportFormat = 'pdf' | 'word' | 'report'

export const getIncidentReportData = async (id: string): Promise<any> => {
  try {
    const response = await axiosInstance.get(`${ENDPOINT_PATHS.incidents.details.replace('{id}', id)}/report`)

    return response.data
  } catch (error) {
    console.error('Error fetching incident report data:', error)
    throw error
  }
}

export const exportIncidentReport = async (id: string, incidentNumber: string, format: ExportFormat = 'pdf'): Promise<void> => {
  try {
    let endpoint = `${ENDPOINT_PATHS.incidents.details.replace('{id}', id)}/export/pdf`
    let mimeType = 'application/pdf'
    let extension = 'pdf'

    if (format === 'word') {
      endpoint = `${ENDPOINT_PATHS.incidents.details.replace('{id}', id)}/export/word`
      mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      extension = 'docx'
    } else if (format === 'report') {
      endpoint = `${ENDPOINT_PATHS.incidents.details.replace('{id}', id)}/report`
      mimeType = 'application/pdf'
      extension = 'pdf'
    }

    const response = await axiosInstance.get(endpoint, {
      responseType: 'blob'
    })

    const blob = new Blob([response.data], { type: mimeType })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.setAttribute('download', `Incident-${format === 'report' ? 'Full-Report' : 'Report'}-${incidentNumber}.${extension}`)
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
  } catch (error) {
    console.error(`Error exporting incident ${format}:`, error)
    throw error
  }
}

export const exportIncidentsToExcel = async (params: Partial<GetIncidentsParams>): Promise<void> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.incidents.exportExcel, {
      params,
      responseType: 'blob'
    })

    const blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.setAttribute('download', `Incidents-Report-${new Date().toISOString().split('T')[0]}.xlsx`)
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
  } catch (error) {
    console.error('Error exporting incidents to excel:', error)
    throw error
  }
}

export const getIncidentAttachmentsPaged = async (params: GetIncidentAttachmentsParams): Promise<IncidentAttachmentPagedResult> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.incidents.attachmentsPaged.replace('{incidentId}', params.incidentId), {
      params: {
        Page: params.page,
        PageSize: params.pageSize
      }
    })

    return response.data
  } catch (error) {
    console.error('Error fetching paged incident attachments:', error)
    throw error
  }
}

export const uploadIncidentAttachment = async (incidentId: string, file: File, description?: string): Promise<void> => {
  try {
    const formData = new FormData()

    formData.append('File', file)

    if (description) {
      formData.append('description', description)
    }

    await axiosInstance.post(ENDPOINT_PATHS.incidents.attachments.replace('{incidentId}', incidentId), formData, {
      headers: {
        'Content-Type': undefined
      }
    })
  } catch (error) {
    console.error('Error uploading incident attachment:', error)
    throw error
  }
}

export const deleteIncidentAttachment = async (attachmentId: string): Promise<void> => {
  try {
    await axiosInstance.delete(ENDPOINT_PATHS.incidents.attachmentDelete.replace('{attachmentId}', attachmentId))
  } catch (error) {
    console.error('Error deleting incident attachment:', error)
    throw error
  }
}

export const updateFinancialLoss = async (payload: { incidentId: string; financialLoss: number }): Promise<void> => {
  try {
    await axiosInstance.patch(ENDPOINT_PATHS.incidents.financialLoss, payload)
  } catch (error) {
    console.error('Error updating financial loss:', error)
    throw error
  }
}
