export type IncidentStatistics = {
  totalIncidents: number
  openIncidents: number
  pendingCompletion: number
  underInvestigation: number
  awaitingAction: number
  closedIncidents: number
  accidents: number
  incidents: number
  nearMisses: number
  investigationsOpen: number
  correctiveActionsOpen: number
  overdueTasks: number
  averageClosureDays: number
  investigationRate: number
  incidentsByType: Record<string, number>
  incidentsByStatus: Record<string, number>
  incidentsByCause: Record<string, number>
  incidentsByRootCause: Record<string, number>
  totalInjuries: number
  seriousInjuries: number
  minorInjuries: number
  firstAidCases: number
  medicalTreatmentCases: number
  hospitalizations: number
  fatalities: number
  employeeInjuries: number
  nonEmployeeInjuries: number
  injuriesByType: Record<string, number>
  injuriesByBodyArea: Record<string, number>
  injuriesByHealthStatus: Record<string, number>
  injuriesByFirstAidType: Record<string, number>
  topInjuryTypes: Record<string, number>
  averageInjuriesPerIncident: number
  seriousInjuryRate: number
}

