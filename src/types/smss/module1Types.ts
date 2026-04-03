//DEPARTMENTS
export type DepartmentType = {
  id: string
  name: string
  nameAr: string
  description: string | null
  descriptionAr: string | null
  managerId: string | null
  managerName: string | null
  parentDepartmentId: string | null
  parentDepartmentName: string | null
  isActive: boolean
  usersCount: number
  subDepartmentsCount: number
  createdAt: string // أو Date لو هتعملي parsing
}

//ROLES
export interface Role {
  id: string
  name: string
  description: string | null
  userCount: number
  createdAt: string
}
