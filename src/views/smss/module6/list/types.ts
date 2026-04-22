import type { Department } from '@/server/queries/lookupQueries'
import type { User } from '@/services/usersService'
import type { Site } from '@/services/sitesService'
import type { Activity } from '@/services/activitiesService'

export type RiskType = 'chemical' | 'other'

export type BaseRiskData = {
  title: string
  titleAr: string
  description?: string
  descriptionAr?: string
  departmentId?: string
  riskOwnerId?: string
  locationId?: string
  activityId?: string
  currentControls?: string
  currentControlsAr?: string
  exposureMechanism?: string
  exposureMechanismAr?: string
  requiredControls?: string
  requiredControlsAr?: string
  responsiblePartyId?: string
  responsibleDepartmentId?: string
  implementationDueDate?: string
  status?: string
  hazardIcon?: string
  hazardIconUrl?: string
}

export type ChemicalRiskData = BaseRiskData & {
  hazardIcon?: string
  hazardIconUrl?: string
  chemicalProductIdentifier?: string
  chemicalHazardIdentification?: string
  chemicalComposition?: string
  chemicalFirstAid?: string
  chemicalFireFighting?: string
  chemicalAccidentalRelease?: string
  chemicalHandlingStorage?: string
  chemicalExposureControls?: string
  chemicalPhysicalProperties?: string
  chemicalStabilityReactivity?: string
  chemicalToxicologicalInfo?: string
  chemicalEcologicalInfo?: string
  chemicalDisposal?: string
  chemicalTransportInfo?: string
  chemicalRegulatoryInfo?: string
  chemicalOtherInfo?: string
  chemicalSdsFileUrl?: string
}

export type OtherRiskData = BaseRiskData

export type RiskModalProps = {
  open: boolean
  handleClose: () => void
  riskData?: any | null
  departments?: Department[]
  users?: User[]
  sites?: Site[]
  activities?: Activity[]
  statuses?: { status: string; statusName: string }[]
  onSuccess?: () => void
}

export type FormValidationProps = {
  currentStep: number
  isEdit: boolean
  riskType: RiskType | null
  baseFormData: BaseRiskData
}

export type StepNavigationProps = {
  currentStep: number
  steps: string[]
  isStepValid: () => boolean
  loading: boolean
  onBack: () => void
  onNext: () => void
  onClose: () => void
  onSubmit: (e: React.FormEvent) => void
  isEdit: boolean
}
