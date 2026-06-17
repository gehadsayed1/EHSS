'use client'

import { useState } from 'react'

import Modal from '@mui/material/Modal'
import Box from '@mui/material/Box'
import Stepper from '@mui/material/Stepper'
import Step from '@mui/material/Step'
import StepLabel from '@mui/material/StepLabel'
import Alert from '@mui/material/Alert'
import { useTheme } from '@mui/material/styles'

import type { RiskDict } from '@/hooks/useRiskTranslations'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import ModalHeader from '../list/components/ModalHeader'
import ModalFooter from '../list/components/ModalFooter'

type Props = {
  open: boolean
  renderStep: (step: number) => React.ReactNode
  onSubmit: () => Promise<void>
  onCancel: () => void
  validateStep: (step: number) => string | null
  saving: boolean
  isEdit?: boolean
  w?: RiskDict['jsa']['wizard']
}

const JSAWizard = ({ open, renderStep, onSubmit, onCancel, validateStep, saving, isEdit = false, w }: Props) => {
  const [activeStep, setActiveStep] = useState(0)
  const [stepError, setStepError] = useState<string | null>(null)
  const theme = useTheme()
  const isRtl = theme.direction === 'rtl'

  const WIZARD_STEPS = [
    { label: w?.stepGeneralInfo ?? 'General Info', icon: 'ri-information-line' },
    { label: w?.stepStepsDefinition ?? 'Steps', icon: 'ri-list-ordered' },
    { label: w?.stepHazards ?? 'Hazards', icon: 'ri-alert-line' },
    { label: w?.stepControls ?? 'Controls', icon: 'ri-shield-check-line' },
    { label: w?.stepReview ?? 'Review', icon: 'ri-eye-line' }
  ]

  const isLastStep = activeStep === WIZARD_STEPS.length - 1

  const handleNext = () => {
    const err = validateStep(activeStep)

    if (err) {
      setStepError(err)
      
return
    }

    setStepError(null)
    setActiveStep(s => s + 1)
  }

  const handleBack = () => {
    setStepError(null)
    if (activeStep === 0) onCancel()
    else setActiveStep(s => s - 1)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const err = validateStep(activeStep)

    if (err) {
      setStepError(err)
      
return
    }

    setStepError(null)
    await onSubmit()
  }

  // Build steps array for ModalFooter
  const stepLabels = WIZARD_STEPS.map(s => s.label)

  return (
    <Modal open={open} onClose={onCancel}>
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: { xs: '95%', sm: '90%', md: '85%', lg: '80%' },
          maxWidth: '1200px',
          height: '95vh',
          maxHeight: '95vh',
          bgcolor: 'background.paper',
          borderRadius: '14px',
          boxShadow:
            theme.palette.mode === 'dark'
              ? '0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.06)'
              : '0 24px 64px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.04)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* Header */}
        <ModalHeader isEdit={isEdit} onClose={onCancel} />

        {/* Stepper */}
        <Box
          sx={{
            px: 3,
            pt: 1.5,
            pb: 0.5,
            bgcolor:
              theme.palette.mode === 'dark'
                ? 'rgba(var(--mui-palette-background-defaultChannel) / 0.4)'
                : 'rgba(var(--mui-palette-background-defaultChannel) / 0.6)',
            borderBottom: '1px solid',
            borderColor: 'divider'
          }}
        >
          <Stepper
            activeStep={activeStep}
            alternativeLabel
            sx={{
              '& .MuiStepLabel-label': { fontWeight: 600, fontSize: '0.8rem' },
              '& .MuiStepLabel-label.Mui-active': { fontWeight: 700, fontSize: '0.85rem' },
              '& .MuiStepConnector-line': { borderTopWidth: 2 },
              '& .MuiStepIcon-root': { fontSize: '1.4rem' },
              '& .MuiStepIcon-root.Mui-active': { color: 'primary.main', fontSize: '1.5rem' },
              '& .MuiStepIcon-root.Mui-completed': { color: 'success.main', fontSize: '1.4rem' }
            }}
          >
            {WIZARD_STEPS.map((step, index) => (
              <Step key={step.label} completed={activeStep > index}>
                <StepLabel>{step.label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </Box>

        {/* Content */}
        <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', p: 2 }}>
          {stepError && (
            <Alert severity='error' onClose={() => setStepError(null)} sx={{ mb: 2, borderRadius: '14px' }}>
              {stepError}
            </Alert>
          )}
          <form onSubmit={handleSubmit}>{renderStep(activeStep)}</form>
        </Box>

        {/* Footer */}
        <PermissionGate permission={PERMISSIONS.JSA.EDIT}>
          <ModalFooter
            currentStep={activeStep}
            steps={stepLabels}
            isStepValid={() => validateStep(activeStep) === null}
            loading={saving}
            onBack={handleBack}
            onNext={handleNext}
            onClose={onCancel}
            onSubmit={handleSubmit}
            isEdit={isEdit}
          />
        </PermissionGate>
      </Box>
    </Modal>
  )
}

export default JSAWizard
