import * as v from 'valibot'

export interface LicenseTypeParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  isActive?: boolean
}

export interface LicenseParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  status?: string
  licenseTypeId?: number
  from?: string
  to?: string
}
export type LicenseStatus = 'active' | 'expired' | 'pending' | 'cancelled'

export interface LicenseDataType {
  id: number

  type: string
  number: string
  issuer: string
  expiryDate: string
  status: LicenseStatus

  issueDate?: string
  renewalDate?: string

  attachments?: string[]
}

export const licenseSchema = (dictionary: any) =>
  v.object({
    id: v.optional(v.number()),

    licenseNumber: v.pipe(
      v.string(),
      v.nonEmpty(dictionary?.validation?.licenseNumberRequired || 'License number is required')
    ),

    licenseTypeId: v.pipe(
      v.number(),
      v.minValue(1, dictionary?.validation?.licenseTypeRequired || 'License type is required')
    ),

    issuingAuthorityId: v.optional(
      v.string()

      //v.nonEmpty(dictionary?.validation?.authorityRequired || 'Issuing authority is required')
    ),

    issueDate: v.pipe(v.string(), v.nonEmpty(dictionary?.validation?.issueDateRequired || 'Issue date is required')),

    expiryDate: v.pipe(v.string(), v.nonEmpty(dictionary?.validation?.expiryDateRequired || 'Expiry date is required')),

    renewalDate: v.pipe(
      v.string(),
      v.nonEmpty(dictionary?.validation?.renewalDateRequired || 'Renewal date is required')
    ),

    notes: v.optional(v.string())
  })

export type LicenseSchemaType = v.InferOutput<ReturnType<typeof licenseSchema>>

export interface License extends LicenseSchemaType {
  id?: number
}
