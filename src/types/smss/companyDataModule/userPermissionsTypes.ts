export interface DepartmentSearchParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: 'asc' | 'desc' | string
  SearchTerm?: string
  isActive?: boolean
  departmentId?: string | null
  siteId?: string | null
  role?: string | null
}

export interface User {
  id?: string
  email: string
  userName: string
  fullName: string
  fullNameAr: string

  departmentId: number | null
  departmentName: string | null
  departmentNameAr: string | null

  siteId: number | null
  siteName: string | null
  siteNameAr: string | null

  jobTitle: string | null
  jobTitleAr: string | null

  employeeId: number | null
  gender: string | null

  isActive: boolean
  lastLoginAt?: string | null

  createdAt?: string // ISO date

  roles: string[]
}
