export type IncidentStatistics = {
  totalIncidents: number
  pendingInvestigation: number
  openCorrectiveActions: number
  closedCases: number
  incidentsByType: Record<string, number>
}
