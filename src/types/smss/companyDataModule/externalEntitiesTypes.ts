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

export const externalEntitiesSchema = (dictionary: any) =>
  v.object({
    id: v.optional(v.string()),

    name: v.pipe(v.string(), v.nonEmpty(dictionary?.validation?.nameRequired || 'Name is required')),

    nameAr: v.pipe(v.string(), v.nonEmpty(dictionary?.validation?.nameArRequired || 'الاسم العربي مطلوب')),

    entityType: v.pipe(v.string(), v.nonEmpty(dictionary?.validation?.entityTypeRequired || 'Entity type is required')),

    contactPerson: v.pipe(
      v.string(),
      v.nonEmpty(dictionary?.validation?.contactPersonRequired || 'Contact person is required')
    ),

    phoneNumber: v.pipe(v.string(), v.nonEmpty(dictionary?.validation?.phoneRequired || 'Phone number is required')),

    email: v.pipe(
      v.string(),
      v.nonEmpty(dictionary?.validation?.emailRequired || 'Email is required'),
      v.email(dictionary?.validation?.emailInvalid || 'Invalid email')
    ),

    address: v.nullish(v.string()),
    addressAr: v.nullish(v.string()),

    isActive: v.nonNullish(v.boolean())
  })

// Type
export type ExternalEntitiesSchemaType = v.InferOutput<ReturnType<typeof externalEntitiesSchema>>

// Interface
export interface ExternalEntity extends ExternalEntitiesSchemaType {
  id?: string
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
export const entityUserSchema = (dictionary: any) =>
  v.object({
    externalEntityId: v.optional(v.string()),

    fullName: v.pipe(v.string(), v.nonEmpty('Name is required')),

    fullNameAr: v.optional(v.string()),

    email: v.pipe(v.string(), v.nonEmpty('Email is required'), v.email('Invalid email format')),

    password: v.pipe(
      v.string(),
      v.nonEmpty('Password is required'),
      v.minLength(8, 'Password must be at least 8 characters')
    ),

    phoneNumber: v.optional(v.string()),

    permissionLevel: v.picklist(Object.values(PermissionLevel), 'Invalid permission level'),

    position: v.picklist(Object.values(Position), 'Invalid position'),

    isPrimary: v.boolean()
  })

export type entityUserSchemaType = v.InferOutput<ReturnType<typeof entityUserSchema>>

// Interface
export interface EntityUser extends entityUserSchemaType {
  id?: string
}
