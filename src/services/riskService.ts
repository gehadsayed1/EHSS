import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

// ─── DTO Split ────────────────────────────────────────────────────────────────
//
// RiskListItemDTO — lean shape for list pages, tables, and dropdowns.
// Contains only the fields needed to render a row or option.
// Does NOT include SDS chemical fields, nested arrays, or implementation details.
//
// RiskDataType — full detail shape. Used for detail pages, forms, and edit views.
// RiskDataType remains the canonical type; RiskListItemDTO is a strict subset.
//
// Migration rule:
//   List queries  → return RiskListItemDTO[]
//   Detail queries → return RiskDataType
//   Dropdowns / lookups → use RiskListItemDTO (id + title + riskNumber only)

export interface RiskListItemDTO {
  id: string
  riskNumber: string
  title: string
  titleAr: string
  departmentId: string
  departmentName: string
  status: number
  statusName: string
  statusColor: string
  riskOwnerId: string
  riskOwnerName: string
  responsiblePartyId: string | null
  responsiblePartyName: string | null
  responsibleDepartmentId: string | null
  responsibleDepartmentName: string | null
  hazardIcon: string
  hazardIconUrl: string | null
  isChemical: boolean
  locationId: string | null
  locationName: string | null
  activityId: number | null
  activityName: string | null
  createdById: string
  createdByName: string
  createdAt: string
  updatedAt: string | null
}

export interface RiskListResponse {
  items: RiskListItemDTO[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export interface RiskParams {
  Page?: number
  PageSize?: number
  status?: string
  departmentId?: string
  isChemical?: boolean
  SearchTerm?: string
  SortBy?: string
  SortOrder?: 'asc' | 'desc'
  riskLevel?: number
}

// RiskResponse is kept as an alias for backward compatibility.
// New code should use RiskListResponse directly.
export type RiskResponse = RiskListResponse

export interface RiskDataType {
  id: string
  riskNumber: string
  title: string
  titleAr: string
  description: string
  descriptionAr: string
  hazardIcon: string
  hazardIconUrl: string | null
  isChemical: boolean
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
  activityId: number | null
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

export const getRisks = async (params: RiskParams = {}): Promise<RiskListResponse> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.Risk.listing, { params })
    return response.data
  } catch (error) {
    console.error('Error fetching risks:', error)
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

// ─── Mutation functions removed ───────────────────────────────────────────────
// addRisk, updateRisk, deleteRisk have been replaced by Server Actions
// in src/server/actions/riskActions.ts. All writes go through riskActions.ts ONLY.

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
  totalJSAs: number
  approvedJSAs: number
  draftJSAs: number
  risksByStatus: Record<string, number>
  risksByLevel: Record<string, number>
  risksByDepartment: Record<string, number>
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
