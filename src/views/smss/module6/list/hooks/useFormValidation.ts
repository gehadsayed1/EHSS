import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import type { FormValidationProps } from '../types'

export const useFormValidation = ({ currentStep, isEdit, riskType, baseFormData }: FormValidationProps) => {
  const t = useRiskTranslations()
  const s = t?.form?.steps

  const isStepValid = () => {
    if (currentStep === 0 && !isEdit) return riskType !== null
    if (currentStep === 1 || (currentStep === 0 && isEdit)) return baseFormData.title.trim() !== ''
    return true
  }

  const getSteps = () => {
    if (isEdit) {
      return [s?.basicInfo ?? 'Basic Information', s?.review ?? 'Review']
    }
    if (riskType === 'chemical') {
      return [
        s?.type ?? 'Risk Type',
        s?.basicInfo ?? 'Basic Information',
        s?.ownership ?? 'Ownership',
        s?.locationExposure ?? 'Location & Exposure',
        s?.statusSubmit ?? 'Status & Submit',
        s?.sdsSections ?? 'SDS Sections',
        s?.review ?? 'Review'
      ]
    }
    return [
      s?.type ?? 'Risk Type',
      s?.basicInfo ?? 'Basic Information',
      s?.ownership ?? 'Ownership',
      s?.locationExposure ?? 'Location & Exposure',
      s?.statusSubmit ?? 'Status & Submit',
      s?.review ?? 'Review'
    ]
  }

  return { isStepValid, getSteps }
}
