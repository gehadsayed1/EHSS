import type { RiskDataType } from '@/services/riskService'

export interface HazardFormControl {
  _key: string
  controlType: number
  description: string
  descriptionAr: string
  requiredPPE: string[]
  ppeInput: string
}

export interface HazardFormState {
  hazardType: string
  hazardTypeAr: string
  description: string
  descriptionAr: string
  taskOrProcess: string
  taskOrProcessAr: string
  potentialConsequence: string
  potentialConsequenceAr: string
  locationId: string | null
  reportedById: string
  source: string
  sourceId: string
  riskRegisterId: string | null
  status: number

  /** Runtime only — full Risk object fetched after linking. Never sent to API. */
  linkedRisk: RiskDataType | null
  controls: HazardFormControl[]
}
