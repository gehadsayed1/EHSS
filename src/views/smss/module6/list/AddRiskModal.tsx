// React Imports
import { useState, useEffect } from 'react'

// Next Imports
import { useParams } from 'next/navigation'

// MUI Imports
import Modal from '@mui/material/Modal'
import Box from '@mui/material/Box'
import Stepper from '@mui/material/Stepper'
import Step from '@mui/material/Step'
import StepLabel from '@mui/material/StepLabel'
import Alert from '@mui/material/Alert'

// Component Imports
import RiskTypeSelector from './components/RiskTypeSelector'
import BasicInfoForm from './components/BasicInfoForm'
import ChemicalRiskForm from './components/ChemicalRiskForm'
import OtherRiskForm from './components/OtherRiskForm'
import ReviewStep from './components/ReviewStep'
import ModalHeader from './components/ModalHeader'
import ModalFooter from './components/ModalFooter'

// Hook Imports
import { useRiskForm } from './hooks/useRiskForm'
import { useFormValidation } from './hooks/useFormValidation'

// Type Imports
import type { RiskModalProps } from './types'
import { addRisk, updateRisk } from '@/services/riskService'

const AddRiskModal = ({
  open,
  handleClose,
  riskData,
  departments = [],
  users = [],
  locations = [],
  activities = [],
  statuses = [],
  onSuccess
}: RiskModalProps) => {
  // States
  const [loading, setLoading] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  // Hooks
  const { lang: locale } = useParams()

  const {
    currentStep,
    setCurrentStep,
    riskType,
    setRiskType,
    baseFormData,
    chemicalFormData,
    otherFormData,
    handleInputChange,
    resetForm,
    getFinalData
  } = useRiskForm(riskData, riskData !== null)

  const { isStepValid, getSteps } = useFormValidation({
    currentStep,
    isEdit: riskData !== null,
    riskType,
    baseFormData
  })

  const isEdit = riskData !== null
  const steps = getSteps()

  useEffect(() => {
    if (open && !isEdit) {
      resetForm()
    }
  }, [open, isEdit])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setSubmitError(null)

    try {
      const finalData = getFinalData()

      if (isEdit && riskData) {
        await updateRisk(riskData.id, finalData)
      } else {
        await addRisk(finalData)
      }

      if (onSuccess) {
        onSuccess()
      }

      handleClose()
    } catch (error: any) {
      const msg =
        error?.response?.data?.message ||
        error?.response?.data?.title ||
        error?.message ||
        'An unexpected error occurred. Please try again.'
      setSubmitError(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      aria-labelledby='add-risk-modal-title'
      aria-describedby='add-risk-modal-description'
    >
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: { xs: '95%', sm: '90%', md: '85%', lg: '80%' },
          maxWidth: '1200px',
          maxHeight: '95vh',
          bgcolor: 'background.paper',
          borderRadius: 0.5,
          boxShadow: 24,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* Header */}
        <ModalHeader isEdit={isEdit} onClose={handleClose} />

        {/* Stepper */}
        {!isEdit && (
          <Box sx={{ px: 2, pt: 2 }}>
            <Stepper activeStep={currentStep} alternativeLabel>
              {steps.map(label => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </Box>
        )}

        {/* Content */}
        <Box
          sx={{
            flex: 1,
            overflowY: 'auto',
            p: 2
          }}
        >
          {submitError && (
            <Alert severity='error' onClose={() => setSubmitError(null)} sx={{ mb: 2 }}>
              {submitError}
            </Alert>
          )}
          <form onSubmit={handleSubmit}>
            {/* Risk Type Selection Step */}
            {currentStep === 0 && !isEdit && (
              <RiskTypeSelector selectedRiskType={riskType} onRiskTypeSelect={setRiskType} />
            )}

            {/* Basic Information Step */}
            {(currentStep === 1 || (currentStep === 0 && isEdit)) && (
              <BasicInfoForm
                formData={baseFormData}
                onInputChange={handleInputChange('base')}
                departments={departments}
                users={users}
                locations={locations}
                activities={activities}
              />
            )}

            {/* Chemical Risk Details Step */}
            {currentStep === 2 && riskType === 'chemical' && (
              <ChemicalRiskForm formData={chemicalFormData} onInputChange={handleInputChange('chemical')} />
            )}

            {/* Other Risk Details Step */}
            {currentStep === 2 && riskType === 'other' && (
              <OtherRiskForm formData={otherFormData} onInputChange={handleInputChange('other')} statuses={statuses} />
            )}

            {/* Review Step */}
            {((!isEdit && currentStep === 3) || (isEdit && currentStep === 2)) && (
              <ReviewStep
                baseFormData={baseFormData}
                chemicalFormData={chemicalFormData}
                otherFormData={otherFormData}
                riskType={riskType}
              />
            )}
          </form>
        </Box>

        {/* Footer */}
        <ModalFooter
          currentStep={currentStep}
          steps={steps}
          isStepValid={isStepValid}
          loading={loading}
          onBack={handleBack}
          onNext={handleNext}
          onClose={handleClose}
          onSubmit={handleSubmit}
          isEdit={isEdit}
        />
      </Box>
    </Modal>
  )
}

export default AddRiskModal
