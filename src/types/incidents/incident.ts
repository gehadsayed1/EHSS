import type { InjuryDetails } from './injury'
import type { InvestigationDetails } from './investigation'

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
  recoveryAction: string
  recoveryActionAr: string
  reportedByName: string
  reportedAt: string
  directOfficerName: string
  priority: number
  priorityName: string
  priorityColor: string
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
  recoveryAction?: string
  recoveryActionAr?: string
  reportedByName: string
  reportedAt: string
  directOfficerName: string
  priority: number
  priorityName: string
  priorityColor: string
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
  reportedAt?: string
  directOfficerName: string
  workStartTime?: string
  causes: string | number[] // Backend JSON string or frontend array
  causesName: string[]
  initialCauses: string | number[] // Backend JSON string or frontend array
  initialCausesName: string[]
  recoveryAction: string
  recoveryActionAr: string
  equipmentRepaired: boolean
  equipmentRepairedDetails?: string
  hazardsRemoved: boolean
  hazardsRemovedDetails?: string
  financialLoss: number | null
  requiresInvestigation: boolean
  decisionJustification?: string
  decisionDate?: string
  closedAt?: string
  closedByName?: string
  coordinates?: string
  siteSketch?: string
  injuries: InjuryDetails[]
  investigations: InvestigationDetails[]
}

export type UpdateIncidentCausesPayload = {
  incidentNumber: string
  causes: string // Stringified JSON
  initialCauses: string // Stringified JSON
}
