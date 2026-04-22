export interface ExternalEntitiesParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  status?: string
  entityType?: string
  isActive?: boolean
}
export interface ExternalEntitiesType {
  id?: string
  name: string
  nameAr: string
  entityType: string
  contactPerson: string
  phoneNumber: string
  email: string
  address: string | null
  addressAr: string | null
  isActive: boolean
  usersCount: number
  createdAt: string
}
