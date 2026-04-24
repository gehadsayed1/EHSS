export type RootCauseAnalysis = {
  id?: string
  taskId?: string
  incidentId?: string
  rootCause: string
  rootCauseAr?: string
  actualCauser: string
  actualCauserAr?: string
  category: number
  preventionRequirement: string
  preventionRequirementAr?: string
  responsiblePartyId: string
  likelihood?: number
  severity?: number
}
