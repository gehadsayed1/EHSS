// React Imports
import { useState, useEffect } from 'react'

// MUI Imports
import Modal from '@mui/material/Modal'
import Box from '@mui/material/Box'
import Stepper from '@mui/material/Stepper'
import Step from '@mui/material/Step'
import StepLabel from '@mui/material/StepLabel'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Collapse from '@mui/material/Collapse'
import Divider from '@mui/material/Divider'
import Typography from '@mui/material/Typography'

// Component Imports
import RiskTypeSelector from './components/RiskTypeSelector'
import BasicInfoForm from './components/BasicInfoForm'
import ResponsiblePartyForm from './components/ResponsiblePartyForm'
import LocationInfoForm from './components/LocationInfoForm'
import ChemicalDetailsForm from './components/ChemicalDetailsForm'
import ChemicalRiskForm from './components/ChemicalRiskForm'
import OtherRiskForm from './components/OtherRiskForm'
import ReviewStep from './components/ReviewStep'
import ModalHeader from './components/ModalHeader'
import ModalFooter from './components/ModalFooter'

// Hook Imports
import { useRiskForm } from './hooks/useRiskForm'
import { useFormValidation } from './hooks/useFormValidation'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'

// Type Imports
import type { RiskModalProps } from './types'
import type { Department } from '@/server/queries/lookupQueries'
import type { User } from '@/services/usersService'
import type { Site } from '@/services/sitesService'
import type { Activity } from '@/services/activitiesService'
import { createRiskAction, updateRiskAction } from '@/server/actions/riskActions'

const AddRiskModal = ({
  open,
  handleClose,
  riskData,
  departments = [],
  users = [],
  sites = [],
  activities = [],
  statuses = [],
  onSuccess
}: RiskModalProps) => {
  const [loading, setLoading] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [chemicalPanelOpen, setChemicalPanelOpen] = useState(false)
  const t = useRiskTranslations()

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

  // Reset chemical panel when modal closes/opens
  useEffect(() => {
    if (!open) {
      setChemicalPanelOpen(false)
    }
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
        const rawStatus = riskType === 'chemical' ? (chemicalFormData as any).status : (otherFormData as any).status
        const resolvedStatus = rawStatus != null && rawStatus !== '' ? Number(rawStatus) : riskData.status
        const updatePayload = {
          ...riskData,
          ...finalData,
          status: resolvedStatus,
          assessments: undefined,
          controlMeasures: undefined,
          reviews: undefined
        }
        const result = await updateRiskAction(riskData.id, updatePayload)
        if (!result.success) throw new Error(result.error ?? 'Failed to update risk')
      } else {
        const createResult = await createRiskAction(finalData as any)
        if (!createResult.success || !createResult.data) throw new Error(createResult.error ?? 'Failed to create risk')
        // POST /Risk doesn't accept status — if user selected non-Open status,
        // immediately PUT the created risk to apply it
        const rawStatus = riskType === 'chemical' ? (chemicalFormData as any).status : (otherFormData as any).status
        const resolvedStatus = rawStatus != null && rawStatus !== '' ? Number(rawStatus) : null
        if (resolvedStatus !== null && !isNaN(resolvedStatus) && resolvedStatus !== 0) {
          const statusResult = await updateRiskAction(createResult.data.id, {
            ...createResult.data,
            status: resolvedStatus,
            assessments: undefined,
            controlMeasures: undefined,
            reviews: undefined
          } as any)
          if (!statusResult.success) throw new Error(statusResult.error ?? 'Failed to set risk status')
        }
      }

      if (onSuccess) onSuccess()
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
    if (currentStep < steps.length - 1) setCurrentStep(currentStep + 1)
  }

  const handleBack = () => {
    if (currentStep > 0) setCurrentStep(currentStep - 1)
  }

  return (
    <Modal open={open} onClose={handleClose}>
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
          boxShadow: theme =>
            theme.palette.mode === 'dark'
              ? '0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.06)'
              : '0 24px 64px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.04)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <ModalHeader isEdit={isEdit} onClose={handleClose} />

        {/* Stepper — create mode only */}
        {!isEdit && (
          <Box
            sx={{
              px: 3,
              pt: 2.5,
              pb: 1,
              bgcolor: theme =>
                theme.palette.mode === 'dark'
                  ? 'rgba(var(--mui-palette-background-defaultChannel) / 0.4)'
                  : 'rgba(var(--mui-palette-background-defaultChannel) / 0.6)',
              borderBottom: '1px solid',
              borderColor: 'divider'
            }}
          >
            <Stepper
              activeStep={currentStep}
              alternativeLabel
              sx={{
                '& .MuiStepLabel-label': { fontWeight: 600, fontSize: '0.95rem' },
                '& .MuiStepLabel-label.Mui-active': { fontWeight: 700, fontSize: '1rem' },
                '& .MuiStepConnector-line': { borderTopWidth: 2 },
                '& .MuiStepIcon-root': { fontSize: '1.6rem' },
                '& .MuiStepIcon-root.Mui-active': { color: 'primary.main', fontSize: '1.8rem' },
                '& .MuiStepIcon-root.Mui-completed': { color: 'success.main', fontSize: '1.6rem' }
              }}
            >
              {steps.map(label => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </Box>
        )}

        <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', p: 3 }}>
          {submitError && (
            <Alert
              severity='error'
              onClose={() => setSubmitError(null)}
              sx={{ mb: 2.5, borderRadius: 0 }}
              icon={<i className='ri-error-warning-line' style={{ fontSize: 20 }} />}
            >
              {submitError}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            {/* ── CREATE: Risk Type step ── */}
            {currentStep === 0 && !isEdit && (
              <RiskTypeSelector selectedRiskType={riskType} onRiskTypeSelect={setRiskType} />
            )}

            {/* ── Basic Info (create step 1 / edit step 0) ── */}
            {(currentStep === 1 || (currentStep === 0 && isEdit)) && (
              <>
                <BasicInfoForm
                  formData={baseFormData}
                  onInputChange={handleInputChange('base')}
                  departments={departments}
                  users={users}
                />

                {/* ── Inline chemical panel — edit mode only ── */}
                {isEdit && riskType === 'chemical' && (
                  <Box sx={{ mt: 3 }}>
                    <Divider sx={{ mb: 2 }} />
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Box
                          sx={{
                            width: 32,
                            height: 32,
                            borderRadius: '14px',
                            bgcolor: 'warning.lighter',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          <i
                            className='ri-flask-line'
                            style={{ fontSize: 18, color: 'var(--mui-palette-warning-main)' }}
                          />
                        </Box>
                        <Box>
                          <Typography variant='subtitle2' fontWeight={700}>
                            {t?.form?.editChemicalTitle ?? 'Chemical / SDS Details'}
                          </Typography>
                          <Typography variant='caption' color='text.secondary'>
                            {chemicalPanelOpen
                              ? (t?.form?.editChemicalCollapse ?? 'Click to collapse')
                              : (t?.form?.editChemicalExpand ?? 'Click to view and edit SDS fields')}
                          </Typography>
                        </Box>
                      </Box>
                      <Button
                        variant={chemicalPanelOpen ? 'outlined' : 'contained'}
                        color='warning'
                        size='small'
                        startIcon={<i className={chemicalPanelOpen ? 'ri-arrow-up-s-line' : 'ri-edit-line'} />}
                        onClick={() => setChemicalPanelOpen(p => !p)}
                        sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px' }}
                      >
                        {chemicalPanelOpen
                          ? (t?.form?.collapseBtn ?? 'Collapse')
                          : (t?.form?.editChemicalBtn ?? 'Edit Chemical Fields')}
                      </Button>
                    </Box>

                    <Collapse in={chemicalPanelOpen} timeout={300}>
                      <Box
                        sx={{
                          mt: 1,
                          p: 2.5,
                          border: '1px solid',
                          borderColor: 'warning.light',
                          borderRadius: '14px',
                          bgcolor: 'background.paper'
                        }}
                      >
                        <ChemicalRiskForm formData={chemicalFormData} onInputChange={handleInputChange('chemical')} />
                      </Box>
                    </Collapse>
                  </Box>
                )}
              </>
            )}

            {/* ── CREATE: Ownership step (step 2) ── */}
            {!isEdit && currentStep === 2 && (
              <ResponsiblePartyForm
                formData={baseFormData}
                onInputChange={handleInputChange('base')}
                departments={departments}
                users={users}
              />
            )}

            {/* ── CREATE: Location & Exposure step (step 3) ── */}
            {!isEdit && currentStep === 3 && (
              <LocationInfoForm
                formData={baseFormData}
                onInputChange={handleInputChange('base')}
                sites={sites}
                activities={activities}
              />
            )}

            {/* ── CREATE: Chemical Details (date + status) step 4 ── */}
            {!isEdit && currentStep === 4 && riskType === 'chemical' && (
              <ChemicalDetailsForm formData={chemicalFormData} onInputChange={handleInputChange('chemical')} />
            )}

            {/* ── CREATE: Other Risk Details step 4 ── */}
            {!isEdit && currentStep === 4 && riskType === 'other' && (
              <OtherRiskForm formData={otherFormData} onInputChange={handleInputChange('other')} statuses={statuses} />
            )}

            {/* ── CREATE: SDS Sections step 5 (chemical only) ── */}
            {!isEdit && currentStep === 5 && riskType === 'chemical' && (
              <ChemicalRiskForm formData={chemicalFormData} onInputChange={handleInputChange('chemical')} />
            )}

            {/* ── Review step (create step 5 other / step 6 chemical / edit step 1) ── */}
            {((!isEdit && currentStep === steps.length - 1) || (isEdit && currentStep === 1)) && (
              <ReviewStep
                baseFormData={baseFormData}
                chemicalFormData={chemicalFormData}
                otherFormData={otherFormData}
                riskType={riskType}
              />
            )}
          </form>
        </Box>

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
