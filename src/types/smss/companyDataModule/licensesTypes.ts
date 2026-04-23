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

export const getRenewLicenseSchema = (t: any) => {
  return v.pipe(
    v.object({
      renewalDate: v.pipe(v.string(), v.nonEmpty(t.renew.required)),
      newExpiryDate: v.pipe(v.string(), v.nonEmpty(t.renew.required)),
      attachment: v.optional(v.any())
    }),

    v.check(input => {
      if (!input.newExpiryDate || !input.renewalDate) return true

      return new Date(input.newExpiryDate) > new Date(input.renewalDate)
    }, t.renew.date_error)
  )
}

export type RenewLicenseFormData = v.InferOutput<ReturnType<typeof getRenewLicenseSchema>>
export interface LicenseRenewRequest extends RenewLicenseFormData {
  licenseId?: string
}
