/**
 * INSPECTION DETAILS SERVICE
 * 
 * Feature layer service - ONLY for details components
 * 
 * RULES:
 * - ONLY details components can import this service
 * - Container and presentation components CANNOT use this service
 * - No list data operations allowed
 */

import type { InspectionDataType, InspectionChecklistItem } from '@/services/operations-safety-services/inspections'
import {
  getInspection,
  getInspectionChecklistItems,
  getInspectionTemplate
} from '@/services/operations-safety-services/inspections'

/**
 * Fetch single inspection details
 * ONLY for details component usage
 */
export const fetchInspectionDetails = async (id: string): Promise<InspectionDataType> => {
  return await getInspection(id)
}

/**
 * Fetch inspection checklist items
 * ONLY for details component usage
 */
export const fetchInspectionChecklist = async (checklistId: string): Promise<InspectionChecklistItem[]> => {
  return await getInspectionChecklistItems(checklistId)
}

/**
 * Fetch inspection template data
 * ONLY for details component usage
 */
export const fetchInspectionTemplateData = async (templateId: string): Promise<{ checklistId: string }> => {
  return await getInspectionTemplate(templateId)
}
