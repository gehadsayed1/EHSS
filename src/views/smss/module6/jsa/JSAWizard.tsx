'use client'

/**
 * JSAWizard
 *
 * Wraps JSAForm's existing state logic in a 4-step Stepper UX.
 * ⚠️  All business logic, validation, and API calls live in JSAForm — untouched.
 * This component only manages step navigation and renders the relevant
 * form sections for each step.
 */

import { useState, useRef } from 'react'
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Stepper,
  Step,
  StepLabel,
  Alert,
  CircularProgress,
  Divider,
  Paper,
  Chip,
  Stack
} from '@mui/material'
import type { JSAResponse } from '@/services/jsaService'

// ─── Wizard step definitions ─────────────────────────────────────────────────

const WIZARD_STEPS = [
  { label: 'General Info', icon: 'ri-information-line', description: 'Task name, location, department' },
  { label: 'Steps & Hazards', icon: 'ri-alert-line', description: 'Define task steps and hazards' },
  { label: 'Controls', icon: 'ri-shield-check-line', description: 'Add control measures per hazard' },
  { label: 'Review', icon: 'ri-eye-line', description: 'Review before submitting' }
]

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  /** Pass the inner form render function — JSAForm calls this with its state */
  renderStep: (step: number) => React.ReactNode
  /** Called when user clicks Submit on final step */
  onSubmit: () => Promise<void>
  /** Called when user clicks Cancel */
  onCancel: () => void
  /** Validate current step — return error string or null */
  validateStep: (step: number) => string | null
  /** True while the API call is in-flight */
  saving: boolean
  /** True when editing an existing JSA */
  isEdit?: boolean
}

// ─── Component ────────────────────────────────────────────────────────────────

const JSAWizard = ({ renderStep, onSubmit, onCancel, validateStep, saving, isEdit = false }: Props) => {
  const [activeStep, setActiveStep] = useState(0)
  const [stepError, setStepError] = useState<string | null>(null)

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
    if (activeStep === 0) {
      onCancel()
    } else {
      setActiveStep(s => s - 1)
    }
  }

  const handleSubmit = async () => {
    const err = validateStep(activeStep)
    if (err) {
      setStepError(err)
      return
    }
    setStepError(null)
    await onSubmit()
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* ── Stepper Header ── */}
      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
        <CardContent sx={{ py: '20px !important' }}>
          <Stepper activeStep={activeStep} alternativeLabel>
            {WIZARD_STEPS.map((step, index) => (
              <Step key={step.label} completed={activeStep > index}>
                <StepLabel
                  optional={
                    <Typography variant='caption' color='text.disabled' sx={{ display: { xs: 'none', sm: 'block' } }}>
                      {step.description}
                    </Typography>
                  }
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.75 }}>
                    <i className={step.icon} style={{ fontSize: 14, opacity: 0.7 }} />
                    <span>{step.label}</span>
                  </Box>
                </StepLabel>
              </Step>
            ))}
          </Stepper>
        </CardContent>
      </Card>

      {/* ── Step Error ── */}
      {stepError && (
        <Alert severity='error' onClose={() => setStepError(null)}>
          {stepError}
        </Alert>
      )}

      {/* ── Step Content ── */}
      <Box sx={{ minHeight: 200 }}>{renderStep(activeStep)}</Box>

      {/* ── Navigation Bar ── */}
      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
        <CardContent sx={{ py: '14px !important' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
            {/* Left: step indicator */}
            <Typography variant='caption' color='text.disabled'>
              Step {activeStep + 1} of {WIZARD_STEPS.length}
            </Typography>

            {/* Right: nav buttons */}
            <Stack direction='row' spacing={1.5}>
              <Button
                variant='outlined'
                onClick={handleBack}
                disabled={saving}
                startIcon={<i className={activeStep === 0 ? 'ri-close-line' : 'ri-arrow-left-line'} />}
                sx={{ textTransform: 'none' }}
              >
                {activeStep === 0 ? 'Cancel' : 'Back'}
              </Button>

              {!isLastStep ? (
                <Button
                  variant='contained'
                  onClick={handleNext}
                  endIcon={<i className='ri-arrow-right-line' />}
                  sx={{ textTransform: 'none' }}
                >
                  Next
                </Button>
              ) : (
                <Button
                  variant='contained'
                  color='primary'
                  onClick={handleSubmit}
                  disabled={saving}
                  startIcon={saving ? <CircularProgress size={15} color='inherit' /> : <i className='ri-save-line' />}
                  sx={{ textTransform: 'none', minWidth: 140 }}
                >
                  {saving ? 'Saving…' : isEdit ? 'Update JSA' : 'Create JSA'}
                </Button>
              )}
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}

export default JSAWizard
