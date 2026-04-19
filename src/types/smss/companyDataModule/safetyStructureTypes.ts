export interface SafetyRolesParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  isActive?: boolean
}
export interface SafetyRole {
  id?: string
  name: string
  nameAr: string
  description: string | null
  descriptionAr: string | null
  displayOrder: number
  isActive: boolean
  employeesCount: number
  createdAt: string | Date
}

export interface CreateSafetyRoleDto {
  id?: any
}
export interface EmployeeAssignment {
  id?: any
}
export interface AssignRolePayload {
  id?: any
}
