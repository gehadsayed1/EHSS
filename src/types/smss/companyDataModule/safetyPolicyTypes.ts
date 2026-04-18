import * as v from 'valibot'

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

/* export interface SafetyPolicy {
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
} */

export const SafetyPolicySchema = v.object({
  companyName: v.optional(v.string()),
  companyLogo: v.nullish(
    v.pipe(
      v.instance(File, 'Please select a valid file'),
      v.mimeType(['image/jpeg', 'image/png', 'image/webp'], 'Only JPEG, PNG and WebP are allowed'),
      v.maxSize(1024 * 1024 * 5, 'Max file size is 5MB')
    )
  ),

  // المعلومات الأساسية (POL-YYYY-###)
  policyNumber: v.pipe(v.string(), v.minLength(1, 'رقم السياسة مطلوب')),
  version: v.pipe(v.string(), v.minLength(1, 'الإصدار مطلوب')),
  effectiveDate: v.pipe(v.string(), v.minLength(1, 'تاريخ الاعتماد مطلوب')),
  reviewDate: v.pipe(v.string(), v.minLength(1, 'تاريخ المراجعة مطلوب')),
  ownerDepartmentId: v.pipe(v.string(), v.minLength(1, 'مالك السياسة مطلوب')),
  status: v.pipe(v.string(), v.minLength(1, 'حالة السياسة مطلوبة')),
  pdfUrl: v.nullish(
    v.union([
      v.pipe(
        v.any(),
        v.check(file => file instanceof File && file.size > 0, 'ملف السياسة مطلوب'),
        v.check(
          file => file instanceof File && file.size <= 1 * 1024 * 1024,
          'حجم الملف يجب أن يكون أقل من 1 ميجابايت'
        ),
        v.check(file => file instanceof File && file.type === 'application/pdf', 'يجب رفع ملف بصيغة PDF فقط')
      ),
      v.pipe(v.string(), v.minLength(1, 'ملف السياسة مطلوب'))
    ])
  ),
  introduction: v.string(),
  introductionAr: v.pipe(v.string(), v.minLength(1, 'المقدمة مطلوبة')),
  vision: v.string(),
  visionAr: v.pipe(v.string(), v.minLength(1, 'الرؤية مطلوبة')),
  objectives: v.string(),
  objectivesAr: v.pipe(v.string(), v.minLength(1, 'الأهداف مطلوبة')),
  values: v.string(),
  valuesAr: v.pipe(v.string(), v.minLength(1, 'القيم مطلوبة')),
  managementCommitments: v.string(),
  managementCommitmentsAr: v.pipe(v.string(), v.minLength(1, 'التزامات الإدارة مطلوبة')),
  rightsAndDuties: v.string(),
  rightsAndDutiesAr: v.pipe(v.string(), v.minLength(1, 'الحقوق والواجبات مطلوبة')),

  riskManagementPlans: v.optional(v.string()),
  riskManagementPlansAr: v.optional(v.string()),
  riskMatrix: v.optional(v.string()),
  riskMatrixAr: v.optional(v.string()),
  controlSystems: v.optional(v.string()),
  controlSystemsAr: v.optional(v.string()),
  auditSchedules: v.optional(v.string()),
  auditSchedulesAr: v.optional(v.string()),
  safetyRecords: v.optional(v.string()),
  safetyRecordsAr: v.optional(v.string()),

  contractRequirements: v.optional(v.string()),
  contractRequirementsAr: v.optional(v.string()),
  performanceCriteria: v.optional(v.string()),
  performanceCriteriaAr: v.optional(v.string()),
  trainingSystem: v.optional(v.string()),
  trainingSystemAr: v.optional(v.string()),
  communicationMethods: v.optional(v.string()),
  communicationMethodsAr: v.optional(v.string()),
  reportingSystem: v.optional(v.string()),
  reportingSystemAr: v.optional(v.string()),
  firstAidTeam: v.optional(v.string()),
  firstAidTeamAr: v.optional(v.string()),

  approvals: v.optional(
    v.array(
      v.object({
        approverRole: v.optional(v.string()),
        approverName: v.optional(v.string()),
        approverRoleAr: v.optional(v.string()),
        approverTitle: v.optional(v.string()),
        biometricData: v.optional(v.string()),
        displayOrder: v.optional(v.string()),
        signatureImageBase64: v.optional(v.any()),
        signatureUrl: v.optional(v.string()),
        approvedAt: v.optional(v.string()),
        signatureImageUrl: v.optional(v.string())
      })
    )
  ),

  policyPdf: v.optional(v.string())
})
export type SafetyPolicySchema = v.InferInput<typeof SafetyPolicySchema>

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface SafetyPolicy extends SafetyPolicySchema {
  id?: string
  ownerDepartmentName: string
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
