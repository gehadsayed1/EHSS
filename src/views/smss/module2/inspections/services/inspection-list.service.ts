/**
 * INSPECTION LIST SERVICE
 * 
 * Domain layer service - ONLY for InspectionsListTable container
 * 
 * RULES:
 * - ONLY container components can import this service
 * - Forms and details components CANNOT use this service
 * - No cross-layer sharing allowed
 */

import type { InspectionDataType, UserType } from '@/services/operations-safety-services/inspections'
import { getInspections, getInspectors, deleteInspection } from '@/services/operations-safety-services/inspections'

export interface InspectionListParams {
  Page: number
  PageSize: number
  globalFilter?: string
  status?: string
  inspectorId?: string
  fromDate?: string
  toDate?: string
}

export interface InspectionListResponse {
  items: InspectionDataType[]
  totalCount: number
}

/**
 * Fetch inspection list with filters and pagination
 * ONLY for domain layer container usage
 */
export const fetchInspectionList = async (params: InspectionListParams): Promise<InspectionListResponse> => {
  return await getInspections(params)
}

/**
 * Fetch inspectors for filter dropdown
 * ONLY for domain layer container usage
 */
export const fetchInspectorsList = async (): Promise<{ users: UserType[] }> => {
  return await getInspectors()
}

/**
 * Delete inspection from list
 * ONLY for domain layer container usage
 */
export const deleteInspectionFromList = async (id: string): Promise<void> => {
  return await deleteInspection(id)
}
