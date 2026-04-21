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
      return ['Basic Information', 'Review']
    }
    return [
      'Risk Type',
      'Basic Information',
      'Location & Exposure',
      riskType === 'chemical' ? 'Chemical Details' : 'Risk Details',
      'Review'
    ]
  }

  return {
    isStepValid,
    getSteps
  }
}
