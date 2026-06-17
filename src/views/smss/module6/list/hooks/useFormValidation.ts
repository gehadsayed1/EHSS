import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import type { FormValidationProps } from '../types'

export const useFormValidation = ({ currentStep, isEdit, riskType, baseFormData }: FormValidationProps) => {
  const t = useRiskTranslations()
  const s = t?.form?.steps

  const isStepValid = () => {
    // Step 0 create: must select a risk type
    if (currentStep === 0 && !isEdit) return riskType !== null

    // Step 1 create / Step 0 edit: Basic Info — title required
    if (currentStep === 1 && !isEdit) return baseFormData.title.trim() !== ''
    if (currentStep === 0 && isEdit) return baseFormData.title.trim() !== ''

    // Step 2 create / Step 1 edit: Ownership — departmentId + riskOwnerId required
    if (currentStep === 2 && !isEdit) return !!baseFormData.departmentId?.trim() && !!baseFormData.riskOwnerId?.trim()
    if (currentStep === 1 && isEdit) return !!baseFormData.departmentId?.trim() && !!baseFormData.riskOwnerId?.trim()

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
