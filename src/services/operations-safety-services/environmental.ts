/**
 * EHS Environmental Cases — Client-Side Service Layer
 *
 * DOMAIN: Operations Safety → Environmental Cases (workflow system)
 * NOT related to: /environmental/dashboard (monitoring readings)
 *
 * RULES:
 *   - ALL endpoints imported from ENDPOINT_PATHS.operationsSafety.environmental
 *   - NO raw URL strings in this file
 *   - Used by Client Components and form dialogs only
 *   - Server Components use server/queries/environmentalQueries.ts instead
 *   - Mutations use server/actions/environmentalActions.ts instead
 */

import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

const EP = ENDPOINT_PATHS.operationsSafety.environmental

// ─── Shared Lookup Types ──────────────────────────────────────────────────────

export interface EnvironmentalUserLookup {
  id: string
  fullName: string
  fullNameAr: string
  email: string
  jobTitle: string | null
  jobTitleAr: string | null
  departmentId: string | null
  departmentName: string | null
  departmentNameAr: string | null
}

export interface EnvironmentalDepartmentLookup {
  id: string
  name: string
  nameAr: string
}

// ─── Template Types ───────────────────────────────────────────────────────────

export interface EnvironmentalTemplateListItemDTO {
  id: string
  name: string
  nameAr: string
  caseTypeId: string
  caseTypeName: string
  caseTypeNameAr: string
  /** Number of requirements auto-generated when a case is created from this template */
  requirementsCount: number
  isActive: boolean
  createdAt: string
}

export interface EnvironmentalTemplateDetailType extends EnvironmentalTemplateListItemDTO {
  description: string | null
  descriptionAr: string | null
  requirements: EnvironmentalTemplateRequirement[]
}

export interface EnvironmentalTemplateRequirement {
  id: string
  description: string
  descriptionAr: string
  displayOrder: number
}

// ─── Case Type Lookup ─────────────────────────────────────────────────────────

export interface CaseTypeDTO {
  id: string
  name: string
  nameAr: string
}

// ─── Case DTOs (strict List vs Detail separation) ────────────────────────────
//
// CaseListItemDTO  → lean shape for table rows and dropdowns.
//                    Contains only fields needed to render a row.
//                    NEVER includes requirements array.
//
// CaseDetailType   → full shape for detail page, edit form, and workflow tabs.
//                    Includes requirements array and all relational data.
//
// Migration rule:
//   List queries   → return CaseListItemDTO[]
//   Detail queries → return CaseDetailType
//   Dropdowns      → use CaseListItemDTO (id + caseNumber + status only)

export interface CaseListItemDTO {
  id: string
  caseNumber: string
  caseTypeId: string
  caseTypeName: string
  caseTypeNameAr: string
  templateId: string
  templateName: string
  templateNameAr: string
  location: string
  locationAr: string
  description: string
  descriptionAr: string
  safetySpecialistId: string
  safetySpecialistName: string
  safetySpecialistNameAr: string
  /** 1 = Open, 2 = Closed */
  status: number
  statusName: string
  statusNameAr: string
  statusColor: string
  isSpecialistSigned: boolean
  totalRequirements: number
  completedRequirements: number
  approvedRequirements: number
  createdAt: string
}

export interface CaseListResponse {
  items: CaseListItemDTO[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export interface CaseDetailType {
  id: string
  caseNumber: string
  caseTypeId: string
  caseTypeName: string
  caseTypeNameAr: string
  templateId: string
  templateName: string
  templateNameAr: string
  location: string
  locationAr: string
  description: string
  descriptionAr: string
  safetySpecialistId: string
  safetySpecialistName: string
  safetySpecialistNameAr: string
  specialistSignature: string | null
  isSpecialistSigned: boolean
  /** 1 = Open, 2 = Closed */
  status: number
  statusName: string
  statusNameAr: string
  statusColor: string
  requirements: RequirementType[]
  closedAt: string | null
  closedByName: string | null
  closedByNameAr: string | null
  createdAt: string
}

// ─── Requirement Types ────────────────────────────────────────────────────────

export interface RequirementType {
  id: string
  caseId: string
  description: string
  descriptionAr: string
  assignedToUserId: string | null
  assignedToUserName: string | null
  assignedToUserNameAr: string | null
  assignedToDepartmentId: string | null
  assignedToDepartmentName: string | null
  assignedToDepartmentNameAr: string | null
  dueDate: string | null
  /** 1 = Open, 2 = Completed, 3 = Overdue */
  status: number
  statusName: string
  statusNameAr: string
  statusColor: string
  executorSignature: string | null
  approverSignature: string | null
  rejectionReason: string | null
  completionDate: string | null
  notes: string | null
  notesAr: string | null
  attachments: RequirementAttachment[]
  createdAt: string
}

export interface RequirementAttachment {
  fileName: string
  fileUrl: string
  fileType: string
  fileSize: number
}

// ─── Statistics Type ──────────────────────────────────────────────────────────

export interface EnvironmentalCaseStatistics {
  totalCases: number
  openCases: number
  closedCases: number
  totalRequirements: number
  openRequirements: number
  completedRequirements: number
  approvedRequirements: number
  overdueRequirements: number
  completionRate: number
  approvalRate: number
  [key: string]: unknown
}

// ─── Query Params ─────────────────────────────────────────────────────────────

export interface EnvironmentalCasesParams {
  Page?: number
  PageSize?: number
  SearchTerm?: string
  /** 'Open' | 'Closed' */
  status?: string
  caseTypeId?: string
  from?: string
  to?: string
}

// ─── Mutation Payloads ────────────────────────────────────────────────────────

export interface CreateCasePayload {
  /** Template ID — requirements are auto-generated from template */
  templateId: string
  location: string
  locationAr: string
  description: string
  descriptionAr: string
}

export interface UpdateCasePayload {
  location: string
  locationAr: string
  description: string
  descriptionAr: string
  safetySpecialistId: string
}

export interface AssignRequirementPayload {
  assignedToUserId?: string
  assignedToDepartmentId?: string
  dueDate: string
}

export interface CompleteRequirementPayload {
  executorSignature: string
  notes: string
  notesAr: string
  attachment?: RequirementAttachment
}

export interface ApproveRequirementPayload {
  approverSignature: string
}

export interface RejectRequirementPayload {
  rejectionReason: string
}

export interface CloseCasePayload {
  signature: string
}

// ─── API Functions ────────────────────────────────────────────────────────────
// Used by Client Components only.
// Server Components use server/queries/environmentalQueries.ts.
// Mutations use server/actions/environmentalActions.ts.

// Cases

export const getCases = async (params: EnvironmentalCasesParams = {}): Promise<CaseListResponse> => {
  try {
    const response = await axiosInstance.get(EP.cases.list, { params })
    return response.data
  } catch (error) {
    console.error('[environmental] getCases error:', error)
    throw error
  }
}

export const getCaseById = async (id: string): Promise<CaseDetailType> => {
  try {
    const response = await axiosInstance.get(EP.cases.detail(id))
    return response.data
  } catch (error) {
    console.error('[environmental] getCaseById error:', error)
    throw error
  }
}

// Requirements

export const getRequirementsByCase = async (caseId: string): Promise<RequirementType[]> => {
  try {
    const response = await axiosInstance.get(EP.requirements.listByCase(caseId))
    return response.data
  } catch (error) {
    console.error('[environmental] getRequirementsByCase error:', error)
    throw error
  }
}

// Templates

export const getTemplates = async (): Promise<EnvironmentalTemplateListItemDTO[]> => {
  try {
    const response = await axiosInstance.get(EP.templates.list)
    return response.data
  } catch (error) {
    console.error('[environmental] getTemplates error:', error)
    throw error
  }
}

export const getTemplateById = async (id: string): Promise<EnvironmentalTemplateDetailType> => {
  try {
    const response = await axiosInstance.get(EP.templates.detail(id))
    return response.data
  } catch (error) {
    console.error('[environmental] getTemplateById error:', error)
    throw error
  }
}

// Case Types

export const getCaseTypes = async (): Promise<CaseTypeDTO[]> => {
  try {
    const response = await axiosInstance.get(EP.types.caseTypes)
    return response.data
  } catch (error) {
    console.error('[environmental] getCaseTypes error:', error)
    throw error
  }
}

// Statistics

export const getStatistics = async (): Promise<EnvironmentalCaseStatistics> => {
  try {
    const response = await axiosInstance.get(EP.statistics.overview)
    return response.data
  } catch (error) {
    console.error('[environmental] getStatistics error:', error)
    throw error
  }
}

// File Upload

export const uploadRequirementFile = async (
  file: File
): Promise<{ success: boolean; fileUrl: string; fileName: string; fileSize: number; fileType: string }> => {
  try {
    const formData = new FormData()
    formData.append('file', file)
    const response = await axiosInstance.post(EP.upload.file, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return response.data
  } catch (error) {
    console.error('[environmental] uploadRequirementFile error:', error)
    throw error
  }
}
