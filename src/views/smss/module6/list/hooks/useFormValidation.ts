// Type Imports
import type { FormValidationProps } from '../types'

export const useFormValidation = ({ currentStep, isEdit, riskType, baseFormData }: FormValidationProps) => {
  const isStepValid = () => {
    if (currentStep === 0 && !isEdit) {
      return riskType !== null
    }
    if (currentStep === 1 || (currentStep === 0 && isEdit)) {
      return baseFormData.title.trim() !== ''
    }
    return true
  }

  const getSteps = () => {
    if (isEdit) {
      // Chemical details are shown inline on the Basic Info step — no separate step needed
      return ['Basic Information', 'Review']
    }
    return ['Risk Type', 'Basic Information', riskType === 'chemical' ? 'Chemical Details' : 'Risk Details', 'Review']
  }

  return {
    isStepValid,
    getSteps
  }
}
