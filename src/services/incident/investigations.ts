import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import type { InvestigationPayload, RootCauseAnalysis } from '@/types/incidents'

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
    await axiosInstance.delete(`/Incident/root-causes/${id}`)
  } catch (error) {
    console.error('Error deleting RCA:', error)
    throw error
  }
}

export const getInvestigations = async ({ incidentId, status, page = 1, pageSize = 10 }: { incidentId: string; status?: string; page?: number; pageSize?: number }) => {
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
