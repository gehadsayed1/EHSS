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
  description: string | null
  descriptionAr: string | null
  caseTypeId: string | number
  caseTypeName: string
  caseTypeNameAr: string
  /** API returns the full requirements array (no separate requirementsCount field) */
  requirements: EnvironmentalTemplateRequirement[]
  isActive: boolean
  createdById: string
  createdByName: string | null
  createdAt: string
}

export interface EnvironmentalTemplateDetailType extends EnvironmentalTemplateListItemDTO {
  // All fields including requirements[] are already in EnvironmentalTemplateListItemDTO
  // Both GET /templates and GET /templates/paged return the full requirements array
}

export interface EnvironmentalTemplateRequirement {
  id: string
  /** API field name: "requirement" (not "description") */
  requirement: string
  requirementAr: string
  correctiveAction: string
  correctiveActionAr: string
  displayOrder: number
}

// ─── Case Type Lookup ─────────────────────────────────────────────────────────

export interface CaseTypeDTO {
  id: string
  name: string
  nameAr: string
}

export interface CaseTypeDetailType extends CaseTypeDTO {
  description: string | null
  descriptionAr: string | null
  isActive: boolean
  createdAt: string
}

export interface CaseTypeListResponse {
  items: CaseTypeDetailType[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export interface CreateCaseTypePayload {
  name: string
  nameAr: string
  description?: string
  descriptionAr?: string
  displayOrder?: number
}

export interface UpdateCaseTypePayload {
  id: string | number
  name: string
  nameAr: string
  description?: string
  descriptionAr?: string
  displayOrder?: number
  isActive: boolean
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
// API STATUS VALUES (confirmed from Swagger response):
//   Case:        0 = Open,  1 = Closed
//   Requirement: 1 = Open,  2 = Completed,  3 = Overdue,  4 = Approved,  5 = Rejected

export interface CaseListItemDTO {
  id: string
  caseNumber: string
  /** API returns number (e.g. 2), not string */
  caseTypeId: number | string
  caseTypeName: string
  caseTypeNameAr: string
  templateId: string
  templateName: string
  templateNameAr?: string | null
  location: string
  locationAr: string
  description: string
  descriptionAr: string
  /** API field: createdById — the user who created the case */
  createdById: string
  /** API field: createdByName — may be null */
  createdByName: string | null
  /** 0 = Open, 1 = Closed */
  status: number
  statusName: string
  statusColor: string
  totalRequirements: number
  completedRequirements: number
  /** Percentage 0–100 */
  completionPercentage: number
  /** Closure signature (field name: "signature" in API) */
  signature: string | null
  signedAt: string | null
  createdAt: string
  updatedAt: string | null
  /** Inline requirements array (present in paged list response) */
  requirements?: RequirementType[]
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

export interface CaseDetailType extends CaseListItemDTO {
  requirements: RequirementType[]
}

// ─── Requirement Types ────────────────────────────────────────────────────────
//
// API field names confirmed from Swagger response:
//   - "requirement" / "requirementAr"  (NOT description/descriptionAr)
//   - "correctiveAction" / "correctiveActionAr"
//   - "assignmentType": "User" | "Department"
//   - status: 1=Open, 2=Completed, 3=Overdue, 4=Approved, 5=Rejected
//   - "completedAt" (not completionDate)
//   - "isOverdue" / "daysRemaining"

export interface RequirementType {
  id: string
  caseId: string
  /** API field: "requirement" (not "description") */
  requirement: string
  requirementAr: string
  correctiveAction: string | null
  correctiveActionAr: string | null
  assignedToUserId: string | null
  assignedToUserName: string | null
  assignedToDepartmentId: string | null
  assignedToDepartmentName: string | null
  /** "User" | "Department" */
  assignmentType: string | null
  assignmentTypeName: string | null
  dueDate: string | null
  /**
   * 1 = Open
   * 2 = Completed
   * 3 = Overdue
   * 4 = Approved
   * 5 = Rejected  ← confirmed from API response (not 1 as previously assumed)
   */
  status: number
  statusName: string
  statusColor: string
  completedAt: string | null
  executorSignature: string | null
  approverSignature: string | null
  rejectionReason: string | null
  notes: string | null
  notesAr: string | null
  isOverdue: boolean
  daysRemaining: number | null
  createdAt: string
  updatedAt: string | null
}

// ─── Statistics Type ──────────────────────────────────────────────────────────

export interface EnvironmentalCaseStatistics {
  totalCases: number
  openCases: number
  inProgressCases: number
  completedCases: number
  closedCases: number
  totalRequirements: number
  openRequirements: number
  inProgressRequirements: number
  completedRequirements: number
  approvedRequirements: number
  overdueRequirements: number
  casesByType: Record<string, number>
  completionPercentage: number
  requirementsCompletionPercentage: number
  /** Legacy aliases kept for backward compat */
  completionRate?: number
  approvalRate?: number
  [key: string]: unknown
}

// ─── Query Params ─────────────────────────────────────────────────────────────

export interface EnvironmentalCasesParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  /** 'Open' | 'Closed' */
  status?: string
  caseTypeId?: string
  from?: string
  to?: string
}

export interface EnvironmentalRequirementsParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  /** Requirement status filter */
  status?: string
  assigneeId?: string
}

export interface EnvironmentalTemplatesParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  isActive?: boolean
  caseTypeId?: string
}

export interface EnvironmentalCaseTypesParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  isActive?: boolean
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
}

/**
 * PUT /Environmental/requirements/{id}
 * Schema: UpdateEnvironmentalRequirementDto — all fields nullable/optional
 */
export interface AssignRequirementPayload {
  correctiveAction?: string | null
  correctiveActionAr?: string | null
  assignedToUserId?: string | null
  assignedToDepartmentId?: string | null
  /** nullable — due date is optional when assigning */
  dueDate?: string | null
}

/**
 * POST /Environmental/requirements/{id}/complete
 * Schema: CompleteEnvironmentalRequirementDto — both fields nullable
 */
export interface CompleteRequirementPayload {
  executorSignature?: string | null
  notes?: string | null
}

/**
 * POST /Environmental/requirements/{id}/approve
 * Schema: ApproveEnvironmentalRequirementDto
 * Single endpoint handles both approve and reject:
 *   - Approve: { approverSignature, isApproved: true }
 *   - Reject:  { approverSignature, isApproved: false, rejectionReason }
 */
export interface ApproveRequirementPayload {
  approverSignature?: string | null
  isApproved: boolean
  rejectionReason?: string | null
}

export interface CloseCasePayload {
  signature: string
}

// ─── Template Mutation Payloads ───────────────────────────────────────────────

export interface CreateTemplateRequirementPayload {
  /** API field name: "requirement" (matches GET /templates/{id} response) */
  requirement: string
  requirementAr: string
  correctiveAction: string
  correctiveActionAr: string
}

export interface CreateTemplatePayload {
  name: string
  nameAr: string
  description: string
  descriptionAr: string
  caseTypeId: number
  requirements: CreateTemplateRequirementPayload[]
}

export interface UpdateTemplatePayload extends CreateTemplatePayload {
  id: string
  isActive: boolean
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

export const getRequirementsByCasePaged = async (
  caseId: string,
  params?: EnvironmentalRequirementsParams
): Promise<{
  items: RequirementType[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}> => {
  try {
    const response = await axiosInstance.get(EP.requirements.listByCasePaged(caseId), { params })
    if (Array.isArray(response.data)) {
      return {
        items: response.data,
        totalCount: response.data.length,
        page: 1,
        pageSize: response.data.length || 10,
        totalPages: 1,
        hasPreviousPage: false,
        hasNextPage: false
      }
    }
    return response.data
  } catch (error) {
    console.error('[environmental] getRequirementsByCasePaged error:', error)
    throw error
  }
}

export const getRequirementById = async (requirementId: string): Promise<RequirementType> => {
  try {
    const response = await axiosInstance.get(EP.requirements.detail(requirementId))
    return response.data
  } catch (error) {
    console.error('[environmental] getRequirementById error:', error)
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

export const getTemplatesPaged = async (params?: {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  isActive?: boolean
  caseTypeId?: string
}): Promise<{
  items: EnvironmentalTemplateListItemDTO[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}> => {
  try {
    const response = await axiosInstance.get(EP.templates.listPaged, { params })
    // Support both paginated and flat array responses
    if (Array.isArray(response.data)) {
      return {
        items: response.data,
        totalCount: response.data.length,
        page: 1,
        pageSize: response.data.length,
        totalPages: 1,
        hasPreviousPage: false,
        hasNextPage: false
      }
    }
    return response.data
  } catch (error) {
    console.error('[environmental] getTemplatesPaged error:', error)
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

export const getCaseTypesPaged = async (params?: {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  isActive?: boolean
}): Promise<CaseTypeListResponse> => {
  try {
    const response = await axiosInstance.get(EP.caseTypes.listPaged, { params })
    if (Array.isArray(response.data)) {
      return {
        items: response.data,
        totalCount: response.data.length,
        page: 1,
        pageSize: response.data.length || 10,
        totalPages: 1,
        hasPreviousPage: false,
        hasNextPage: false
      }
    }
    return response.data
  } catch (error) {
    console.error('[environmental] getCaseTypesPaged error:', error)
    throw error
  }
}

export const getCaseTypeById = async (id: string): Promise<CaseTypeDetailType> => {
  try {
    const response = await axiosInstance.get(EP.caseTypes.detail(id))
    return response.data
  } catch (error) {
    console.error('[environmental] getCaseTypeById error:', error)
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

export const getOverdueReport = async (): Promise<RequirementType[]> => {
  try {
    const response = await axiosInstance.get(EP.statistics.overdue)
    return response.data
  } catch (error) {
    console.error('[environmental] getOverdueReport error:', error)
    throw error
  }
}

// Case number generation

export const generateCaseNumber = async (): Promise<{ number: string }> => {
  try {
    const response = await axiosInstance.get(EP.cases.generateNumber)
    return response.data
  } catch (error) {
    console.error('[environmental] generateCaseNumber error:', error)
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
