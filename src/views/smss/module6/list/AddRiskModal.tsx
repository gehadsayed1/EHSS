// React Imports
import { useState, useEffect } from 'react'

// MUI Imports
import Modal from '@mui/material/Modal'
import Box from '@mui/material/Box'
import Stepper from '@mui/material/Stepper'
import Step from '@mui/material/Step'
import StepLabel from '@mui/material/StepLabel'
import Alert from '@mui/material/Alert'
import Typography from '@mui/material/Typography'
import CircularProgress from '@mui/material/CircularProgress'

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

// Service Imports
import axiosInstance from '@/libs/axios'
import { getUsers } from '@/services/usersService'
import { getSites } from '@/services/sitesService'
import { getActivities } from '@/services/activitiesService'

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
  departments: ssrDepartments = [],
  users: ssrUsers = [],
  sites: ssrSites = [],
  activities: ssrActivities = [],
  statuses = [],
  onSuccess
}: RiskModalProps) => {
  const [loading, setLoading] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [lookupLoading, setLookupLoading] = useState(false)

  // Client-side lookup state — seeded from SSR props, fetched fresh on open
  const [departments, setDepartments] = useState<Department[]>(ssrDepartments)
  const [users, setUsers] = useState<User[]>(ssrUsers)
  const [sites, setSites] = useState<Site[]>(ssrSites)
  const [activities, setActivities] = useState<Activity[]>(ssrActivities)

  const t = useRiskTranslations()

  // Fetch all lookups client-side when modal opens.
  // This guarantees data even when SSR lookup fetches fail (auth timing, etc.)
  useEffect(() => {
    if (!open) return

    // If SSR already gave us all data, use it directly
    if (ssrDepartments.length > 0 && ssrUsers.length > 0 && ssrSites.length > 0 && ssrActivities.length > 0) {
      setDepartments(ssrDepartments)
      setUsers(ssrUsers)
      setSites(ssrSites)
      setActivities(ssrActivities)
      return
    }

    setLookupLoading(true)
    Promise.all([
      axiosInstance.get('/Departments/paged?Page=1&PageSize=500').then(r => r.data?.items ?? r.data ?? []),
      getUsers(),
      getSites(),
      getActivities()
    ])
      .then(([depts, usrs, sts, acts]) => {
        if (depts.length > 0) setDepartments(depts)
        if (usrs.length > 0) setUsers(usrs)
        if (sts.length > 0) setSites(sts)
        if (acts.length > 0) setActivities(acts.filter((a: Activity) => a.isActive))
      })
      .catch(err => console.error('[AddRiskModal] lookup fetch failed:', err))
      .finally(() => setLookupLoading(false))
  }, [open])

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

  // Reset form when modal closes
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

        {/* Stepper — always shown */}
        <Box
          sx={{
            px: 3,
            pt: 1.5,
            pb: 0.5,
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
              '& .MuiStepLabel-label': { fontWeight: 600, fontSize: '0.8rem' },
              '& .MuiStepLabel-label.Mui-active': { fontWeight: 700, fontSize: '0.85rem' },
              '& .MuiStepConnector-line': { borderTopWidth: 2 },
              '& .MuiStepIcon-root': { fontSize: '1.4rem' },
              '& .MuiStepIcon-root.Mui-active': { color: 'primary.main', fontSize: '1.5rem' },
              '& .MuiStepIcon-root.Mui-completed': { color: 'success.main', fontSize: '1.4rem' }
            }}
          >
            {steps.map(label => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </Box>

        <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', p: 2 }}>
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

          {lookupLoading && (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 3, gap: 1.5 }}>
              <CircularProgress size={20} />
              <Typography variant='body2' color='text.secondary'>
                {t?.common?.loading ?? 'Loading...'}
              </Typography>
            </Box>
          )}

          <form onSubmit={handleSubmit}>
            {/* ── Step 0 create: Risk Type selector ── */}
            {currentStep === 0 && !isEdit && (
              <RiskTypeSelector selectedRiskType={riskType} onRiskTypeSelect={setRiskType} />
            )}

            {/* ── Basic Information
                  create: step 1
                  edit:   step 0  ── */}
            {((!isEdit && currentStep === 1) || (isEdit && currentStep === 0)) && (
              <BasicInfoForm
                formData={baseFormData}
                onInputChange={handleInputChange('base')}
                departments={departments}
                users={users}
              />
            )}

            {/* ── Ownership
                  create: step 2
                  edit:   step 1  ── */}
            {((!isEdit && currentStep === 2) || (isEdit && currentStep === 1)) && (
              <ResponsiblePartyForm
                formData={baseFormData}
                onInputChange={handleInputChange('base')}
                departments={departments}
                users={users}
              />
            )}

            {/* ── Location & Exposure
                  create: step 3
                  edit:   step 2  ── */}
            {((!isEdit && currentStep === 3) || (isEdit && currentStep === 2)) && (
              <LocationInfoForm
                formData={baseFormData}
                onInputChange={handleInputChange('base')}
                sites={sites}
                activities={activities}
              />
            )}

            {/* ── Status & Submit (chemical)
                  create: step 4
                  edit:   step 3  ── */}
            {((!isEdit && currentStep === 4) || (isEdit && currentStep === 3)) && riskType === 'chemical' && (
              <ChemicalDetailsForm formData={chemicalFormData} onInputChange={handleInputChange('chemical')} />
            )}

            {/* ── Status & Submit (other)
                  create: step 4
                  edit:   step 3  ── */}
            {((!isEdit && currentStep === 4) || (isEdit && currentStep === 3)) && riskType === 'other' && (
              <OtherRiskForm formData={otherFormData} onInputChange={handleInputChange('other')} statuses={statuses} />
            )}

            {/* ── SDS Sections (chemical only)
                  create: step 5
                  edit:   step 4  ── */}
            {((!isEdit && currentStep === 5) || (isEdit && currentStep === 4)) && riskType === 'chemical' && (
              <ChemicalRiskForm formData={chemicalFormData} onInputChange={handleInputChange('chemical')} />
            )}

            {/* ── Review
                  create: step 5 (other) / step 6 (chemical)
                  edit:   step 4 (other) / step 5 (chemical)  ── */}
            {currentStep === steps.length - 1 && (
              <ReviewStep
                baseFormData={baseFormData}
                chemicalFormData={chemicalFormData}
                otherFormData={otherFormData}
                riskType={riskType}
                departments={departments}
                users={users}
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
