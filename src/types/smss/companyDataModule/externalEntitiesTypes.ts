import * as v from 'valibot'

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

export interface ExternalEntityParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  isActive?: boolean
  entityType?: string
}
export const externalEntitiesSchema = (t: any) =>
  v.object({
    id: v.optional(v.string()),

    name: v.pipe(v.string(), v.nonEmpty(t.validation.nameRequired)),

    nameAr: v.pipe(v.string(), v.nonEmpty(t.validation.nameArRequired)),

    entityType: v.pipe(v.string(), v.nonEmpty(t.validation.entityTypeRequired)),

    contactPerson: v.pipe(v.string(), v.nonEmpty(t.validation.contactPersonRequired)),

    phoneNumber: v.pipe(v.string(), v.nonEmpty(t.validation.phoneRequired)),

    email: v.pipe(v.string(), v.nonEmpty(t.validation.emailRequired), v.email(t.validation.emailInvalid)),

    address: v.nullish(v.string()),
    addressAr: v.nullish(v.string()),

    isActive: v.nonNullish(v.boolean())
  })

// Type
export type ExternalEntitiesSchemaType = v.InferOutput<ReturnType<typeof externalEntitiesSchema>>

// Interface
export interface ExternalEntity extends ExternalEntitiesSchemaType {
  id?: string
  usersCount?: any
  createdAt?: any
}

/////////////// USERS
export enum PermissionLevel {
  VIEW = 'view',
  COMMENT = 'comment',
  REPLY = 'reply',
  SIGN = 'sign',
  SEND = 'send'
}

export enum Position {
  ADMIN = 'admin',
  REPRESENTATIVE = 'representative'
}
export const entityUserSchema = (t: any) =>
  v.object({
    externalEntityId: v.optional(v.string()),

    fullName: v.pipe(v.string(), v.nonEmpty(t.validation.required)),

    fullNameAr: v.optional(v.string()),

    email: v.pipe(v.string(), v.nonEmpty(t.validation.emailRequired), v.email(t.validation.invalidEmail)),

    password: v.optional(
      v.pipe(v.string(), v.nonEmpty(t.validation.passwordRequired), v.minLength(8, t.validation.passwordMin))
    ),

    phoneNumber: v.optional(v.string()),

    permissionLevel: v.picklist(Object.values(PermissionLevel), t.validation.invalidPermission),

    position: v.picklist(Object.values(Position), t.validation.invalidPosition),

    isPrimary: v.boolean()
  })

export type entityUserSchemaType = v.InferOutput<ReturnType<typeof entityUserSchema>>

// Interface
export interface EntityUser extends entityUserSchemaType {
  id?: string
}
