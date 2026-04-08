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
  reportedByName: string
  reportedAt: string
}

export type InjuryDetails = {
  personName: string
  jobTitle: string
  injuryTypeName: string
  bodyArea: string
  firstAidTypeName: string
  healthStatusName: string
}

export type InvestigationDetails = {
  taskNumber: string
  title: string
  statusName: string
  statusColor: string
}

export type Injury = {
  id?: string
  incidentId: string
  personName: string
  jobTitle: string
  injuryType: number
  injuryTypeName: string
  bodyArea: string
  firstAidType: number
  firstAidTypeName: string
  healthStatus: number
  healthStatusName: string
  description?: string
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
  reportedByName: string
  directOfficerName: string
  causesName: string[]
  initialCausesName: string[]
  recoveryAction: string
  equipmentRepaired: boolean
  hazardsRemoved: boolean
  financialLoss: number | null
  requiresInvestigation: boolean
  injuries: InjuryDetails[]
  investigations: InvestigationDetails[]
}
