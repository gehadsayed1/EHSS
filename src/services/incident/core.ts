import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import { mapIncidentToListItem } from '@/utils/mappers/incidents.mapper'
import type {
  Incident,
  GetIncidentsParams,
  PagedResult,
  IncidentListItem,
  IncidentStatistics,
  IncidentDetails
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
      causes: Array.isArray(data.causes) ? JSON.stringify(data.causes) : data.causes,
      initialCauses: Array.isArray(data.initialCauses) ? JSON.stringify(data.initialCauses) : data.initialCauses
    }

    await axiosInstance.put(ENDPOINT_PATHS.incidents.update.replace('{id}', id), { model: formattedData })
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
export const exportIncidentReport = async (id: string, incidentNumber: string): Promise<void> => {
  try {
    const response = await axiosInstance.get(`${ENDPOINT_PATHS.incidents.details.replace('{id}', id)}/export/pdf`, {
      responseType: 'blob'
    })

    const blob = new Blob([response.data], { type: 'application/pdf' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.setAttribute('download', `Incident-Report-${incidentNumber}.pdf`)
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
  } catch (error) {
    console.error('Error exporting incident report:', error)
    throw error
  }
}
