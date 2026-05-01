import * as v from 'valibot'

export interface SafetyRolesParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  isActive?: boolean
}
export interface SafetyRole {
  id?: string | number
  name: string
  nameAr: string
  description: string | null
  descriptionAr: string | null
  displayOrder: number
  isActive: boolean
  employeesCount: number
  createdAt: string | Date
}

export const createSafetyRoleSchema = v.object({
  name: v.pipe(v.string(), v.nonEmpty('Name is required')),
  nameAr: v.pipe(v.string(), v.nonEmpty('الاسم العربي مطلوب')),
  description: v.optional(v.string()),
  descriptionAr: v.optional(v.string()),
  displayOrder: v.pipe(v.number(), v.minValue(0, 'Must be >= 0'))
})

type CreateSafetyRoleSchemaType = v.InferInput<typeof createSafetyRoleSchema>
export interface CreateSafetyRoleDto extends CreateSafetyRoleSchemaType {
  id?: number
}

export const employeeAssignmentSchema = v.object({
  id: v.optional(v.number()),

  employeeId: v.pipe(v.string(), v.nonEmpty('Employee is required')),

  safetyRoleId: v.pipe(v.number(), v.minValue(1, 'Role is required')),

  isPrimary: v.boolean()
})
export type EmployeeAssignmentSchemaType = v.InferInput<typeof employeeAssignmentSchema>
export interface EmployeeAssignment extends EmployeeAssignmentSchemaType {
  id?: number
}
export interface AssignedEmployee {
  id?: string
  employeeId: string
  employeeName: string
  employeeNameAr: string
  employeeNumber: string
  safetyRoleId: number
  safetyRoleName: string
  safetyRoleNameAr: string
  userName: string
  hasUserAccount: boolean
  isPrimary: boolean
  endedAt: string | null
}
export interface AssignRolePayload {
  id?: any
}
export interface EmployeeAssignmentsParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: 'asc' | 'desc'
  SearchTerm?: string

  employeeId?: string
  roleId?: number
  isActive?: boolean
}
