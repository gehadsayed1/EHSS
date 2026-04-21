import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import type { FormValidationProps } from '../types'

export const useFormValidation = ({ currentStep, isEdit, riskType, baseFormData }: FormValidationProps) => {
  const t = useRiskTranslations()
  const s = t?.form?.steps

  const isStepValid = () => {
    // First step always requires a title (both create step 1 and edit step 0)
    if (currentStep === 0 && !isEdit) return riskType !== null
    if (currentStep === 1 && !isEdit) return baseFormData.title.trim() !== ''
    if (currentStep === 0 && isEdit) return baseFormData.title.trim() !== ''
    return true
  }

  const getSteps = () => {
    if (riskType === 'chemical') {
      const steps = [
        s?.basicInfo ?? 'Basic Information',
        s?.ownership ?? 'Ownership',
        s?.locationExposure ?? 'Location & Exposure',
        s?.statusSubmit ?? 'Status & Submit',
        s?.sdsSections ?? 'SDS Sections',
        s?.review ?? 'Review'
      ]
      // Create mode prepends Risk Type selector
      return isEdit ? steps : [s?.type ?? 'Risk Type', ...steps]
    }

    const steps = [
      s?.basicInfo ?? 'Basic Information',
      s?.ownership ?? 'Ownership',
      s?.locationExposure ?? 'Location & Exposure',
      s?.statusSubmit ?? 'Status & Submit',
      s?.review ?? 'Review'
    ]
    return isEdit ? steps : [s?.type ?? 'Risk Type', ...steps]
  }

  return { isStepValid, getSteps }
}
