import * as v from 'valibot'

export interface DepartmentSearchParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: 'asc' | 'desc' | string
  SearchTerm?: string
  isActive?: boolean
  parentDepartmentId?: string | null
}

export const departmentSchema = (dictionary: any) =>
  v.object({
    name: v.pipe(v.string(), v.nonEmpty('English name is required')),
    nameAr: v.pipe(v.string(), v.nonEmpty('الاسم العربي مطلوب')),
    description: v.nullish(v.string()),
    descriptionAr: v.nullish(v.string()),
    managerId: v.nullish(v.nullable(v.string())),
    parentDepartmentId: v.nullish(v.nullable(v.string())),
    isActive: v.boolean()
  })

export type departmentSchemaType = v.InferOutput<ReturnType<typeof departmentSchema>>

export interface Department extends departmentSchemaType {
  id?: string
  managerName?: string | null
  parentDepartmentName?: string | null
  usersCount?: number
  subDepartmentsCount?: number
  createdAt?: string
}

export interface SiteSearchParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: 'asc' | 'desc' | string
  SearchTerm?: string
  isActive?: boolean
}
export const siteSchema = (dictionary: any) =>
  v.object({
    name: v.pipe(v.string(), v.nonEmpty('Site name is required')),
    nameAr: v.pipe(v.string(), v.nonEmpty('اسم الموقع مطلوب')),
    location: v.optional(v.string()),
    latitude: v.optional(v.string()),
    longitude: v.optional(v.string()),
    address: v.optional(v.string()),
    addressAr: v.optional(v.string()),
    isActive: v.boolean()
  })

export type siteSchemaType = v.InferOutput<ReturnType<typeof siteSchema>>

export interface Site extends siteSchemaType {
  id?: string
  usersCount?: number
  createdAt?: string
}
