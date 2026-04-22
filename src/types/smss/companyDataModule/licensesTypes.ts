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
  id?: string
  licenseNumber: string
  licenseTypeId: number
  licenseTypeName: string
  licenseTypeNameAr: string
  issuingAuthorityId: string
  issuingAuthorityName: string
  issueDate: string
  expiryDate: string
  renewalDate: string
  status: string
  statusColor: string
  attachmentsCount: number
  notes: string
  createdByName: string
  createdAt: string
}

export const licenseSchema = (dictionary: any) =>
  v.object({
    id: v.optional(v.string()),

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
  id?: string
}

export interface LicenseRenewRequest {
  licenseId: string
  newExpiryDate: string
  renewalDate: string
  attachment?: File
}
