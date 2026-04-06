import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

export interface RiskParams {
  page?: number
  size?: number
  status?: string
  departmentId?: string
  search?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface RiskResponse {
  data: RiskDataType[]
  total: number
  page: number
  size: number
  totalPages: number
}

export interface RiskDataType {
  id: number
  riskNumber: string
  title: string
  titleAr: string
  description: string
  descriptionAr: string
  hazardIcon: string
  hazardIconUrl: string
  chemicalProductIdentifier: string
  chemicalHazardIdentification: string
  chemicalComposition: string
  chemicalFirstAid: string
  chemicalFireFighting: string
  chemicalAccidentalRelease: string
  chemicalHandlingStorage: string
  chemicalExposureControls: string
  chemicalPhysicalProperties: string
  chemicalStabilityReactivity: string
  chemicalToxicologicalInfo: string
  chemicalEcologicalInfo: string
  chemicalDisposal: string
  chemicalTransportInfo: string
  chemicalRegulatoryInfo: string
  chemicalOtherInfo: string
  chemicalSdsFileUrl: string
  departmentId: string
  departmentName: string
  riskOwnerId: string
  riskOwnerName: string
  currentControls: string
  currentControlsAr: string
  exposureMechanism: string
  exposureMechanismAr: string
  requiredControls: string
  requiredControlsAr: string
  responsiblePartyId: string
  responsiblePartyName: string
  implementationDueDate: string
  status: string
  statusName: string
  statusColor: string
  createdById: string
  createdByName: string
  createdAt: string
  updatedAt: string
}

export const getRisks = async (params: RiskParams = {}): Promise<RiskResponse> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.Risk.listing, { params })
    return response.data
  } catch (error) {
    console.error('Error fetching risks:', error)
    throw error
  }
}

export const addRisk = async (payload: Partial<RiskDataType>): Promise<RiskDataType> => {
  try {
    const response = await axiosInstance.post(ENDPOINT_PATHS.Risk.listing, payload)
    return response.data
  } catch (error) {
    console.error('Error adding risk:', error)
    throw error
  }
}

export const updateRisk = async (id: number, payload: Partial<RiskDataType>): Promise<RiskDataType> => {
  try {
    const response = await axiosInstance.put(`${ENDPOINT_PATHS.Risk.listing}/${id}`, payload)
    return response.data
  } catch (error) {
    console.error('Error updating risk:', error)
    throw error
  }
}

export const deleteRisk = async (id: number): Promise<void> => {
  try {
    await axiosInstance.delete(`${ENDPOINT_PATHS.Risk.listing}/${id}`)
  } catch (error) {
    console.error('Error deleting risk:', error)
    throw error
  }
}
