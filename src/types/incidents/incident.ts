export type Incident = {
  id: string
  incidentNumber: string
  type: number
  typeName: string
  typeColor: string
  status: number
  statusName: string
  statusColor: string
  incidentDateTime: string
  location: string
  locationAr: string
  description: string
  descriptionAr: string
  reportedByName: string
  reportedAt: string
  directOfficerName: string
}

export type IncidentListItem = {
  id: string
  incidentNumber: string
  type: number
  typeName: string
  typeColor: string
  status: number
  statusName: string
  statusColor: string
  incidentDateTime: string
  location: string
  locationAr?: string
  description?: string
  descriptionAr?: string
  reportedByName: string
  reportedAt: string
  directOfficerName: string
}

export type InjuryDetails = {
  personName: string
  jobTitle: string
  injuryTypeName: string
  bodyArea: string
  firstAidTypeName: string
  healthStatusName: string
}

export type Injury = InjuryDetails & {
  id: string
  injuryType: number
  firstAidType: number
  healthStatus: number
  incidentId?: string
  description?: string
}

export type InjuryPayload = Pick<
  Injury,
  'personName' | 'jobTitle' | 'injuryType' | 'bodyArea' | 'firstAidType' | 'healthStatus'
>

export type InvestigationDetails = {
  taskNumber: string
  title: string
  statusName: string
  statusColor: string
}

export type Witness = {
  id?: string
  incidentId: string
  name: string
  contactNumber?: string
  email?: string
  statement?: string
  witnessDate: string
}

export type IncidentDetails = {
  id: string
  incidentNumber: string
  typeName: string
  typeColor: string
  statusName: string
  statusColor: string
  incidentDateTime: string
  location: string
  locationAr: string
  description: string
  descriptionAr: string
  reportedByName: string
  directOfficerName: string
  causes: string | number[] // Backend JSON string or frontend array
  causesName: string[]
  initialCauses: string | number[] // Backend JSON string or frontend array
  initialCausesName: string[]
  recoveryAction: string
  equipmentRepaired: boolean
  hazardsRemoved: boolean
  financialLoss: number | null
  requiresInvestigation: boolean
  decisionJustification?: string
  injuries: InjuryDetails[]
  investigations: InvestigationDetails[]
}

export type RootCauseAnalysis = {
  id?: string
  taskId?: string
  rootCause: string
  rootCauseAr?: string
  actualCauser: string
  actualCauserAr?: string
  category: number
  preventionRequirement: string
  preventionRequirementAr?: string
  responsiblePartyId: string
}

export type UpdateIncidentCausesPayload = {
  incidentNumber: string
  causes: string // Stringified JSON
  initialCauses: string // Stringified JSON
}

export type InvestigationPayload = {
  incidentId: string
  title: string
  startDate: string
  dueDate: string
  investigatorId: string
  teamMembers: string[]
}
