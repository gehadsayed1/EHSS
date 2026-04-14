import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

export interface RiskParams {
  Page?: number
  PageSize?: number
  status?: string
  departmentId?: string
  SearchTerm?: string
  SortBy?: string
  SortOrder?: 'asc' | 'desc'
  riskLevel?: number
}

export interface RiskResponse {
  items: RiskDataType[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export interface RiskDataType {
  id: string
  riskNumber: string
  title: string
  titleAr: string
  description: string
  descriptionAr: string
  hazardIcon: string
  hazardIconUrl: string | null
  chemicalProductIdentifier: string | null
  chemicalHazardIdentification: string | null
  chemicalComposition: string | null
  chemicalFirstAid: string | null
  chemicalFireFighting: string | null
  chemicalAccidentalRelease: string | null
  chemicalHandlingStorage: string | null
  chemicalExposureControls: string | null
  chemicalPhysicalProperties: string | null
  chemicalStabilityReactivity: string | null
  chemicalToxicologicalInfo: string | null
  chemicalEcologicalInfo: string | null
  chemicalDisposal: string | null
  chemicalTransportInfo: string | null
  chemicalRegulatoryInfo: string | null
  chemicalOtherInfo: string | null
  chemicalSdsFileUrl: string | null
  locationId: string | null
  locationName: string | null
  departmentId: string
  departmentName: string
  activityId: string | null
  activityName: string | null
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
  responsibleDepartmentId: string | null
  responsibleDepartmentName: string | null
  implementationDueDate: string | null
  implementerSignature: string | null
  implementedAt: string | null
  safetyManagerSignature: string | null
  closedAt: string | null
  status: number
  statusName: string
  statusColor: string
  assessments: any[]
  controlMeasures: any[]
  reviews: any[]
  createdById: string
  createdByName: string
  createdAt: string
  updatedAt: string | null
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
    const response = await axiosInstance.post(ENDPOINT_PATHS.Risk.create, payload)

    return response.data
  } catch (error) {
    console.error('Error adding risk:', error)
    throw error
  }
}

export const updateRisk = async (id: string, payload: Partial<RiskDataType>): Promise<RiskDataType> => {
  try {
    const response = await axiosInstance.put(`${ENDPOINT_PATHS.Risk.listing}/${id}`, payload)

    return response.data
  } catch (error) {
    console.error('Error updating risk:', error)
    throw error
  }
}

export const getRiskById = async (id: string): Promise<RiskDataType> => {
  try {
    const response = await axiosInstance.get(`${ENDPOINT_PATHS.Risk.byId}/${id}`)
    return response.data
  } catch (error) {
    console.error('Error fetching risk by ID:', error)
    throw error
  }
}

export const deleteRisk = async (id: string): Promise<void> => {
  try {
    await axiosInstance.delete(`${ENDPOINT_PATHS.Risk.listing}/${id}`)
  } catch (error) {
    console.error('Error deleting risk:', error)
    throw error
  }
}

export interface RiskStatisticsGroupItem {
  label: string
  count: number
}

export interface RiskStatisticsResponse {
  totalRisks: number
  openRisks: number
  inProgressRisks: number
  monitoredRisks: number
  closedRisks: number
  lowRisks: number
  mediumRisks: number
  highRisks: number
  veryHighRisks: number
  totalHazards: number
  openHazards: number
  closedHazards: number
  totalControls: number
  verifiedControls: number
  notVerifiedControls: number
  totalJsas: number
  approvedJsas: number
  draftJsas: number
  risksByStatus: RiskStatisticsGroupItem[]
  risksByLevel: RiskStatisticsGroupItem[]
  risksByDepartment: RiskStatisticsGroupItem[]
}

export const getRiskStatistics = async (): Promise<RiskStatisticsResponse> => {
  try {
    const response = await axiosInstance.get('/Risk/statistics')
    return response.data
  } catch (error) {
    console.error('Error fetching risk statistics:', error)
    throw error
  }
}

export interface StatusOption {
  status: number
  statusName: string
}

export const getStatuses = async (): Promise<StatusOption[]> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.Risk.statuses)
    return response.data
  } catch (error) {
    console.error('Error fetching statuses:', error)
    throw error
  }
}
