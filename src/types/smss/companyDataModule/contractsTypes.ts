import * as v from 'valibot'

export interface ContractTypeParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  isActive?: boolean
}

export interface ContractParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  status?: string
  ContractTypeId?: number
  from?: string
  to?: string
}
export type ContractStatus = 'active' | 'expired' | 'pending' | 'cancelled'

export interface ContractDataType {
  id?: string
  contractNumber: string
  contractTypeId: number
  contractTypeName: string
  contractTypeNameAr: string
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

const contractNumberRegex = /^CON-\d{4}-\d{4}$/

export const ContractSchema = (dictionary: any) =>
  v.object({
    contractNumber: v.pipe(
      v.string(),
      v.regex(contractNumberRegex, 'Format must be CON-YYYY-####'),
      v.nonEmpty(dictionary?.validation?.ContractNumberRequired || 'Required')
    ),

    contractorName: v.string(),
    status: v.string(),

    contractTypeId: v.pipe(
      v.number(),
      v.minValue(1, dictionary?.validation?.ContractTypeRequired || 'Contract type is required')
    ),

    contractorId: v.pipe(
      v.string(),
      v.nonEmpty(dictionary?.validation?.ContractorRequired || 'Contractor is required')
    ),

    startDate: v.pipe(v.string(), v.nonEmpty(dictionary?.validation?.startDateRequired || 'Start date is required')),

    endDate: v.pipe(v.string(), v.nonEmpty(dictionary?.validation?.endDateRequired || 'End date is required')),

    renewalDate: v.pipe(
      v.string(),
      v.nonEmpty(dictionary?.validation?.renewalDateRequired || 'Renewal date is required')
    ),

    value: v.pipe(
      v.any(),

      v.transform(val => (val !== null && val !== undefined ? String(val) : '')),

      v.string(),
      v.nonEmpty('Value is required'),
      v.check(val => !isNaN(Number(val)) && val.trim() !== '', 'Must be a valid number')
    ),

    currency: v.string(),

    description: v.optional(v.string()),
    descriptionAr: v.optional(v.string()),

    notes: v.optional(v.string()),
    attachment: v.optional(v.any())
  })

export type ContractSchemaType = v.InferOutput<ReturnType<typeof ContractSchema>>

export interface Contract extends ContractSchemaType {
  id?: string
  contractTypeName?: string
  contractTypeNameAr?: string
}

export const getRenewContractSchema = (t: any) => {
  return v.pipe(
    v.object({
      renewalDate: v.pipe(v.string(), v.nonEmpty(t.renew.required)),
      newEndDate: v.pipe(v.string(), v.nonEmpty(t.renew.required))
    }),

    v.check(input => {
      if (!input.newEndDate || !input.renewalDate) return true

      return new Date(input.newEndDate) > new Date(input.renewalDate)
    }, t.renew.date_error)
  )
}

export type RenewContractFormData = v.InferOutput<ReturnType<typeof getRenewContractSchema>>
export interface ContractRenewRequest extends RenewContractFormData {
  ContractId?: string
}
