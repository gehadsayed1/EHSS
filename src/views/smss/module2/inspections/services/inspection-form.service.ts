/**
 * INSPECTION FORM SERVICE
 * 
 * Feature layer service - ONLY for form components
 * 
 * RULES:
 * - ONLY form components can import this service
 * - Container and presentation components CANNOT use this service
 * - No list data operations allowed
 */

import type { 
  InspectionDataType, 
  InspectionTemplateType,
  DepartmentType,
  SiteType,
  UserType 
} from '@/services/operations-safety-services/inspections'
import {
  addInspection,
  updateInspection,
  getInspectionTemplates,
  getDepartments,
  getSites,
  getInspectors
} from '@/services/operations-safety-services/inspections'

/**
 * Add new inspection
 * ONLY for form component usage
 */
export const createInspection = async (data: Partial<InspectionDataType>): Promise<InspectionDataType> => {
  return await addInspection(data as any)
}

/**
 * Update existing inspection
 * ONLY for form component usage
 */
export const modifyInspection = async (data: Partial<InspectionDataType>): Promise<InspectionDataType> => {
  return await updateInspection(data as any)
}

/**
 * Fetch inspection templates for form dropdown
 * ONLY for form component usage
 */
export const fetchFormTemplates = async (): Promise<InspectionTemplateType[]> => {
  const result = await getInspectionTemplates()
  return result
}

/**
 * Fetch departments for form dropdown
 * ONLY for form component usage
 */
export const fetchFormDepartments = async (): Promise<DepartmentType[]> => {
  const result = await getDepartments()
  return result
}

/**
 * Fetch sites for form dropdown
 * ONLY for form component usage
 */
export const fetchFormSites = async (): Promise<SiteType[]> => {
  const result = await getSites()
  return result
}

/**
 * Fetch inspectors for form dropdown
 * ONLY for form component usage
 */
export const fetchFormInspectors = async (): Promise<UserType[]> => {
  const result = await getInspectors()
  return result.users
}
