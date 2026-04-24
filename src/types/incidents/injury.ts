export type InjuryDetails = {
  personName: string
  jobTitle: string
  injuryTypeName: string
  bodyArea: string
  firstAidTypeName: string
  healthStatusName: string
  classificationName: string
}

export type Injury = InjuryDetails & {
  id: string
  injuryType: number
  firstAidType: number
  healthStatus: number
  classification: number
  incidentId?: string
  description?: string
}

export type InjuryPayload = Pick<
  Injury,
  'personName' | 'jobTitle' | 'injuryType' | 'bodyArea' | 'firstAidType' | 'healthStatus' | 'classification'
>
