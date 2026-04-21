// Type Imports
import type { FormValidationProps } from '../types'

export const useFormValidation = ({ currentStep, isEdit, riskType, baseFormData }: FormValidationProps) => {
  const isStepValid = () => {
    // Step 0 (create): risk type must be selected
    if (currentStep === 0 && !isEdit) return riskType !== null
    // Step 1 (create) / Step 0 (edit): title required
    if (currentStep === 1 || (currentStep === 0 && isEdit)) return baseFormData.title.trim() !== ''
    // All other steps are optional
    return true
  }

  const getSteps = () => {
    if (isEdit) {
      return ['Basic Information', 'Review']
    }
    return [
      'Risk Type',
      'Basic Information',
      'Ownership',
      'Location & Exposure',
      riskType === 'chemical' ? 'Chemical Details' : 'Risk Details',
      'Review'
    ]
  }

  return { isStepValid, getSteps }
}
