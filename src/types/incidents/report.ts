import type { IncidentDetails } from './incident'
import type { InvestigationDetails } from './investigation'
import type { Witness } from './witness'
import type { InjuryDetails } from './injury'
import type { CorrectiveAction } from './capa'

export interface IncidentReportData {
  incident: IncidentDetails
  investigation?: InvestigationDetails | null
  witnesses: Witness[]
  injuries: InjuryDetails[]
  correctiveActions: CorrectiveAction[]
}
