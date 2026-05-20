export type InjuryDetails = {
  personName: string
  personNameAr?: string
  jobTitle?: string
  jobTitleAr?: string
  companyName?: string
  idNumber?: string
  injuryTypeName: string
  bodyArea: string
  bodyAreaAr?: string
  injuryImageUrl?: string
  firstAidTypeName: string
  firstAidDetails?: string
  medicalFacility?: string
  healthStatusName: string
  classificationName?: string
  isEmployee?: boolean
  employeeId?: string
}

export type Injury = InjuryDetails & {
  id: string
  injuryType: number
  firstAidType: number
  healthStatus: number
  classification?: number
  incidentId?: string
  description?: string
}

export type InjuryPayload = {
  personName: string
  personNameAr?: string
  jobTitle?: string
  jobTitleAr?: string
  companyName?: string
  idNumber?: string
  injuryType: number
  bodyArea: string
  bodyAreaAr?: string
  injuryImageUrl?: string
  firstAidType: number
  firstAidDetails?: string
  medicalFacility?: string
  healthStatus: number
  isEmployee?: boolean
  employeeId?: string
}
