'use client'

import { useState, useEffect, useCallback, useRef } from 'react'

import Modal from '@mui/material/Modal'
import Box from '@mui/material/Box'
import Stepper from '@mui/material/Stepper'
import Step from '@mui/material/Step'
import StepLabel from '@mui/material/StepLabel'
import Alert from '@mui/material/Alert'
import { useTheme } from '@mui/material/styles'

import type { HazardListItem } from '@/services/hazardService'
import type { Site } from '@/services/sitesService'
import { getRiskById } from '@/services/riskService'
import { getRiskLookupMap } from '@/services/riskLookupCache'
import { createHazardAction, updateHazardAction, linkHazardToRiskAction } from '@/server/actions/hazardActions'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import ModalHeader from '../list/components/ModalHeader'
import ModalFooter from '../list/components/ModalFooter'
import HazardStepBasicInfo from './steps/HazardStepBasicInfo'
import HazardStepRiskLink from './steps/HazardStepRiskLink'
import HazardStepReview from './steps/HazardStepReview'
import AttachmentStep from '../components/AttachmentStep'
import type { HazardFormState } from './types'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

const emptyForm = (): HazardFormState => ({
  hazardType: '',
  hazardTypeAr: '',
  description: '',
  descriptionAr: '',
  taskOrProcess: '',
  taskOrProcessAr: '',
  potentialConsequence: '',
  potentialConsequenceAr: '',
  locationId: null,
  reportedById: '',
  source: '',
  sourceId: '',
  riskRegisterId: null,
  status: 0,
  linkedRisk: null,
  controls: []
})

let _hydSeq = 0
const hydUid = () => `hh${++_hydSeq}`

const hydrateForm = (item: HazardListItem): HazardFormState => ({
  hazardType: item.hazardType ?? '',
  hazardTypeAr: item.hazardTypeAr ?? '',
  description: item.description ?? '',
  descriptionAr: item.descriptionAr ?? '',
  taskOrProcess: item.taskOrProcess ?? '',
  taskOrProcessAr: item.taskOrProcessAr ?? '',
  potentialConsequence: item.potentialConsequence ?? '',
  potentialConsequenceAr: item.potentialConsequenceAr ?? '',
  locationId: item.locationId ?? null,
  reportedById: item.reportedById ?? '',
  source: item.source ?? '',
  sourceId: item.sourceId ?? '',
  riskRegisterId: item.riskRegisterId ?? null,
  status: item.status ?? 0,
  linkedRisk: null,
  controls: (item.controls ?? []).map(c => ({
    _key: hydUid(),
    controlType: c.controlType,
    description: c.description ?? '',
    descriptionAr: c.descriptionAr ?? '',
    requiredPPE: c.requiredPPE ?? [],
    ppeInput: ''
  }))
})

type Props = {
  open: boolean
  editItem?: HazardListItem | null
  onClose: () => void
  onSuccess: (item: HazardListItem) => void
  sites?: Site[]
}

const HazardModal = ({ open, editItem, onClose, onSuccess, sites: ssrSites = [] }: Props) => {
  const isEdit = !!editItem
  const t = useRiskTranslations()
  const m = t?.hazard?.modal
  const theme = useTheme()

  // CSR fallback — fetch sites on open if SSR prop is empty
  const [sites, setSites] = useState<Site[]>(ssrSites)

  useEffect(() => {
    if (!open) return

    if (ssrSites.length > 0) {
      setSites(ssrSites)
      
return
    }

    import('@/services/sitesService')
      .then(m => m.getSites())
      .then(s => {
        if (s.length > 0) setSites(s)
      })
      .catch(() => {})
  }, [open])

  const [step, setStep] = useState(0)
  const [form, setForm] = useState<HazardFormState>(emptyForm())
  const [saving, setSaving] = useState(false)
  const [stepError, setStepError] = useState<string | null>(null)

  // savedHazardId: set after create/update so the Attachments step has an ID to work with
  const [savedHazardId, setSavedHazardId] = useState<string | null>(editItem?.id ?? null)

  // savedItemRef: holds the saved hazard so onSuccess can be called when the modal closes
  const savedItemRef = useRef<HazardListItem | null>(null)

  // onAttachmentsStepRef: true while the modal is on the Attachments step after a save,
  // prevents the open/editItem useEffect from resetting step back to 0
  const onAttachmentsStepRef = useRef(false)

  // handleDone: called when user closes from the Attachments step (X or Done button)
  const handleDone = useCallback(() => {
    onAttachmentsStepRef.current = false

    if (savedItemRef.current) {
      onSuccess(savedItemRef.current)
      savedItemRef.current = null
    }

    onClose()
  }, [onClose, onSuccess])

  useEffect(() => {
    if (open) {
      // Don't reset if we're already on the Attachments step after a save —
      // that step was reached intentionally and must not be wiped by this effect.
      if (onAttachmentsStepRef.current) return
      setStep(0)
      setStepError(null)
      setSavedHazardId(editItem?.id ?? null)
      const hydrated = editItem ? hydrateForm(editItem) : emptyForm()

      setForm(hydrated)

      // Bug fix: when editing a hazard that already has a linked risk,
      // fetch the full risk object so HazardStepRiskLink can show the preview
      // and the autocomplete can display the selected value.
      if (editItem?.riskRegisterId) {
        getRiskById(editItem.riskRegisterId)
          .then(risk => setForm(prev => ({ ...prev, linkedRisk: risk })))
          .catch(() => {
            // Fallback: try the lookup map for at least riskNumber/title
            getRiskLookupMap()
              .then(map => {
                const r = map.get(editItem.riskRegisterId!)

                if (r) {
                  setForm(prev => ({
                    ...prev,
                    linkedRisk: {
                      id: r.id,
                      riskNumber: r.riskNumber,
                      title: r.title,
                      titleAr: r.titleAr
                    } as any
                  }))
                }
              })
              .catch(() => {
                /* silent */
              })
          })
      }
    }
  }, [open, editItem])

  const patch = useCallback((partial: Partial<HazardFormState>) => {
    setForm(prev => ({ ...prev, ...partial }))
  }, [])

  const STEPS = [
    m?.steps?.basicInfo ?? 'Hazard Identity',
    m?.steps?.taskConsequence ?? 'Task & Consequence',
    m?.steps?.riskLinking ?? 'Risk Linking',
    m?.steps?.attachments ?? 'Attachments',
    m?.steps?.review ?? 'Review & Submit'
  ]

  // Step indices — named constants avoid magic numbers throughout
  const STEP_RISK_LINKING = 2 // last data-entry step before save
  const STEP_ATTACHMENTS = 3 // save happens when entering this step
  const STEP_REVIEW = 4 // final step — "Done" closes the modal

  const validateStep = (s: number): string | null => {
    if (s === 0) {
      if (!form.hazardType.trim()) return m?.validation?.hazardTypeRequired ?? 'Hazard Type (EN) is required.'
      if (!form.description.trim()) return m?.validation?.descriptionRequired ?? 'Description (EN) is required.'
      
return null
    }

    
return null
  }

  const handleNext = () => {
    const err = validateStep(step)

    if (err) {
      setStepError(err)
      
return
    }

    setStepError(null)


    // Leaving Risk Linking (step 2) → save the hazard, then advance to Attachments
    if (step === STEP_RISK_LINKING) {
      handleSubmit({ preventDefault: () => {} } as React.FormEvent)
      
return
    }

    setStep(s => s + 1)
  }

  const handleBack = () => {
    setStepError(null)
    setStep(s => s - 1)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const err = validateStep(step)

    if (err) {
      setStepError(err)
      
return
    }

    setStepError(null)
    setSaving(true)

    try {
      // POST schema only accepts these fields — strip everything else
      const payload = {
        hazardType: form.hazardType,
        hazardTypeAr: form.hazardTypeAr || undefined,
        description: form.description,
        descriptionAr: form.descriptionAr || undefined,
        taskOrProcess: form.taskOrProcess || undefined,
        taskOrProcessAr: form.taskOrProcessAr || undefined,
        potentialConsequence: form.potentialConsequence || undefined,
        potentialConsequenceAr: form.potentialConsequenceAr || undefined,
        locationId: form.locationId || null,
        source: form.source || undefined,
        sourceId: form.sourceId || undefined
      }

      let actionResult =
        isEdit && editItem
          ? await updateHazardAction(editItem.id, { ...payload, id: editItem.id, status: form.status })
          : await createHazardAction(payload)

      if (!actionResult.success || !actionResult.data) throw new Error(actionResult.error ?? 'Failed to save hazard.')

      let savedItem = actionResult.data

      // If a risk was linked in the form, call the dedicated link endpoint.
      // The POST/PUT schema does not accept riskRegisterId — linking is a separate call.
      const desiredRiskId = form.riskRegisterId
      const alreadyLinked = isEdit ? editItem?.riskRegisterId === desiredRiskId : false

      if (desiredRiskId && !alreadyLinked) {
        const linkResult = await linkHazardToRiskAction(savedItem.id, desiredRiskId)

        if (linkResult.success && linkResult.data) {
          savedItem = linkResult.data as HazardListItem
        } else {
          // Link call succeeded (200) but returned no body — patch manually
          savedItem = { ...savedItem, riskRegisterId: desiredRiskId }
        }
      }

      // Store the saved item — onSuccess fires when user closes from the Review step
      savedItemRef.current = savedItem

      // Mark that we're entering the Attachments step so the reset useEffect won't fire
      onAttachmentsStepRef.current = true

      // Advance to Attachments step — user can upload files before reviewing
      setSavedHazardId(savedItem.id)
      setStep(STEP_ATTACHMENTS)
    } catch (err: any) {
      setStepError(err?.response?.data?.message || err?.message || m?.saveFailed || 'Failed to save hazard.')
    } finally {
      setSaving(false)
    }
  }

  const stepContent = [
    <HazardStepBasicInfo key='basic' form={form} patch={patch} sites={sites} showIdentityOnly />,
    <HazardStepBasicInfo key='task' form={form} patch={patch} sites={sites} showTaskConsequenceOnly />,
    <HazardStepRiskLink key='link' form={form} patch={patch} />,
    <AttachmentStep
      key='attachments'
      sourceType='Hazard'
      sourceId={savedHazardId}
      isEdit={isEdit || savedHazardId !== null}
    />,
    <HazardStepReview key='review' form={form} savedHazardId={savedHazardId} sites={sites} />
  ]

  // The Review step is the final step — "Done" closes and fires onSuccess
  const isReviewStep = step === STEP_REVIEW

  return (
    <Modal open={open} onClose={saving ? undefined : isReviewStep ? handleDone : onClose}>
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
        <ModalHeader
          isEdit={isEdit}
          onClose={isReviewStep ? handleDone : onClose}
          title={isEdit ? (m?.editTitle ?? 'Edit Hazard') : (m?.createTitle ?? 'Create Hazard')}
          subtitle={
            isEdit
              ? (m?.editingSubtitle ?? 'Update hazard identification record')
              : (m?.newSubtitle ?? 'New hazard identification record')
          }
          icon={isEdit ? 'ri-edit-2-line' : 'ri-alert-line'}
        />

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
            activeStep={step}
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
            {STEPS.map((label, i) => (
              <Step key={label} completed={step > i}>
                <StepLabel>{label}</StepLabel>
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
          <form onSubmit={handleSubmit}>{stepContent[step]}</form>
        </Box>

        {/* Footer */}
        <PermissionGate permission={PERMISSIONS.HAZARDS.EDIT}>
          <ModalFooter
            currentStep={step}
            steps={STEPS}
            isStepValid={() => validateStep(step) === null}
            loading={saving}
            onBack={handleBack}
            onNext={handleNext}
            onClose={isReviewStep ? handleDone : onClose}
            onSubmit={
              isReviewStep
                ? e => {
                    e.preventDefault()
                    handleDone()
                  }
                : handleSubmit
            }
            isEdit={isEdit}
          />
        </PermissionGate>
      </Box>
    </Modal>
  )
}

export default HazardModal
