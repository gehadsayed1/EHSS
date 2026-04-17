export interface SafetyPolicyApproval {
  approverRole?: string
  approverRoleAr?: string
  approverName?: string
  approverTitle?: string
  signatureUrl?: string
  approvedAt?: string
  signatureImageBase64?: string
  biometricData?: string
  displayOrder?: number
}

export interface SafetyPolicy {
  id?: string
  policyNumber: string
  version: string
  effectiveDate?: string
  reviewDate?: string
  ownerDepartmentId?: string
  ownerDepartmentName?: string
  status?: string
  policyPdf?: string

  //2
  companyName?: string
  companyLogo?: any
  introduction?: string
  introductionAr?: string
  vision?: string
  visionAr?: string
  objectives?: string
  objectivesAr?: string
  values?: string
  valuesAr?: string
  managementCommitments?: string
  managementCommitmentsAr?: string
  rightsAndDuties?: string
  rightsAndDutiesAr?: string

  /////////////////////3
  riskManagementPlans?: string
  riskManagementPlansAr?: string
  riskMatrix?: string
  riskMatrixAr?: string
  controlSystems?: string
  controlSystemsAr?: string
  auditSchedules?: string
  auditSchedulesAr?: string
  safetyRecords?: string
  safetyRecordsAr?: string
  contractRequirements?: string
  contractRequirementsAr?: string
  performanceCriteria?: string
  performanceCriteriaAr?: string
  trainingSystem?: string
  trainingSystemAr?: string
  communicationMethods?: string
  communicationMethodsAr?: string
  reportingSystem?: string
  reportingSystemAr?: string
  firstAidTeam?: string
  firstAidTeamAr?: string

  //4
  approvals?: SafetyPolicyApproval[]
  pdfUrl?: string
}

export interface SafetyPolicyParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  status?: string
  ownerDepartmentId?: string
}

export interface DistributePolicyPayload {
  policyId: string
  departmentIds: string[]
  employeeIds: string[]
  externalEntityIds: string[]
  notes: string
}

export interface PagedResponse<T> {
  data: T[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
}
