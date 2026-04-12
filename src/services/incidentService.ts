import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import { mapIncidentToListItem } from '@/utils/mappers/incidents.mapper'
import type { Incident, GetIncidentsParams, PagedResult, IncidentListItem, IncidentStatistics, IncidentDetails, Injury, InjuryPayload, Witness, WitnessPayload, InvestigationPayload } from '@/types/incidents'

export const getIncidentStatistics = async (): Promise<IncidentStatistics> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.incidents.statistics)

    return response.data
  } catch (error) {
    console.error('Error fetching incident statistics:', error)
    throw error
  }
}

/**
 * Fetches a paged list of incidents with filtering and sorting.
 * Maps parameters to API naming conventions (PascalCase).
 */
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

export type { RootCauseAnalysis } from '@/types/incidents'

export const updateIncidentDetails = async (id: string, data: Partial<IncidentDetails>): Promise<void> => {
  try {
    // If we have causes/initialCauses as arrays, stringify them for the backend
    const formattedData = {
      ...data,
      causes: Array.isArray(data.causes) ? JSON.stringify(data.causes) : data.causes,
      initialCauses: Array.isArray(data.initialCauses) ? JSON.stringify(data.initialCauses) : data.initialCauses
    }

    await axiosInstance.put(ENDPOINT_PATHS.incidents.update.replace('{id}', id), formattedData)
  } catch (error) {
    console.error('Error updating incident:', error)
    throw error
  }
}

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
    await axiosInstance.post(ENDPOINT_PATHS.incidents.rcaRootCauses.replace('{taskId}', taskId), data)
  } catch (error) {
    console.error('Error adding RCA:', error)
    throw error
  }
}

export const deleteInvestigationRootCause = async (id: string): Promise<void> => {
  try {
    // Note: Analysis ID deletion path usually doesn't have taskId if it's a global root-causes delete
    // Looking at Swagger: /api/Incident/root-causes/{analysisId}
    await axiosInstance.delete(`/Incident/root-causes/${id}`)
  } catch (error) {
    console.error('Error deleting RCA:', error)
    throw error
  }
}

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

export const getWitnesses = async (incidentId: string): Promise<Witness[]> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.incidents.witnesses.replace('{incidentId}', incidentId))

    return response.data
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
