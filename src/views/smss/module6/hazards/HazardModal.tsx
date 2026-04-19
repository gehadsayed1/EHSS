'use client'

/**
 * HazardModal
 * Stepper modal for Create / Edit hazards.
 * Mirrors AddRiskModal pattern — same MUI Modal shell, same Stepper nav,
 * same useRiskForm/useFormValidation approach.
 * Submits to POST /Risk/hazards or PUT /Risk/hazards/{id}.
 */

import { useState, useEffect, useCallback } from 'react'
import {
  Modal,
  Box,
  Stepper,
  Step,
  StepLabel,
  Typography,
  Button,
  Divider,
  CircularProgress,
  Alert,
  IconButton
} from '@mui/material'
import { createHazard, updateHazard } from '@/services/hazardService'
import type { HazardListItem } from '@/services/hazardService'

import HazardStepBasicInfo from './steps/HazardStepBasicInfo'
import HazardStepRiskLink from './steps/HazardStepRiskLink'
import HazardStepControls from './steps/HazardStepControls'
import HazardStepReview from './steps/HazardStepReview'

import type { HazardFormState, HazardFormControl } from './types'

// ─── Wizard steps ─────────────────────────────────────────────────────────────

const STEPS = ['Basic Info', 'Risk Linking', 'Controls', 'Review & Submit']

// ─── Initial state factory ────────────────────────────────────────────────────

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
  riskRegisterId: item.riskRegisterId ?? null,
  status: item.status ?? 0,
  linkedRisk: null,
  // Populate existing controls so they appear in Step 3 and are preserved on save
  controls: (item.controls ?? []).map(c => ({
    _key: hydUid(),
    controlType: c.controlType,
    description: c.description ?? '',
    descriptionAr: c.descriptionAr ?? '',
    requiredPPE: c.requiredPPE ?? [],
    ppeInput: ''
  }))
})

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  open: boolean
  editItem?: HazardListItem | null
  onClose: () => void
  onSuccess: (item: HazardListItem) => void
}

// ─── Component ────────────────────────────────────────────────────────────────

const HazardModal = ({ open, editItem, onClose, onSuccess }: Props) => {
  const isEdit = !!editItem

  const [step, setStep] = useState(0)
  const [form, setForm] = useState<HazardFormState>(emptyForm())
  const [saving, setSaving] = useState(false)
  const [stepError, setStepError] = useState<string | null>(null)

  // Hydrate on open
  useEffect(() => {
    if (open) {
      setStep(0)
      setStepError(null)
      setForm(editItem ? hydrateForm(editItem) : emptyForm())
    }
  }, [open, editItem])

  const patch = useCallback((partial: Partial<HazardFormState>) => {
    setForm(prev => ({ ...prev, ...partial }))
  }, [])

  // ── Per-step validation ───────────────────────────────────────────────────

  const validateStep = (s: number): string | null => {
    if (s === 0) {
      if (!form.hazardType.trim()) return 'Hazard Type (EN) is required.'
      if (!form.description.trim()) return 'Description (EN) is required.'
      return null
    }
    if (s === 2) {
      for (let i = 0; i < form.controls.length; i++) {
        if (!form.controls[i].description.trim()) return `Control ${i + 1}: description is required.`
      }
      return null
    }
    return null
  }

  // ── Navigation ────────────────────────────────────────────────────────────

  const handleNext = () => {
    const err = validateStep(step)
    if (err) {
      setStepError(err)
      return
    }
    setStepError(null)
    setStep(s => s + 1)
  }

  const handleBack = () => {
    setStepError(null)
    setStep(s => s - 1)
  }

  // ── Submit ────────────────────────────────────────────────────────────────

  const handleSubmit = async () => {
    const err = validateStep(step)
    if (err) {
      setStepError(err)
      return
    }
    setStepError(null)
    setSaving(true)
    try {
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
        reportedById: form.reportedById || undefined,
        source: form.source || undefined,
        riskRegisterId: form.riskRegisterId || null,
        status: form.status,
        controls: form.controls.map(c => ({
          ...(c._key.startsWith('hh') &&
          editItem?.controls?.find(ec => ec.controlType === c.controlType && ec.description === c.description)?.id
            ? {
                id: editItem.controls.find(ec => ec.controlType === c.controlType && ec.description === c.description)!
                  .id
              }
            : {}),
          controlType: c.controlType,
          description: c.description,
          descriptionAr: c.descriptionAr || undefined,
          requiredPPE: c.requiredPPE ?? []
        }))
      }

      const apiResult =
        isEdit && editItem
          ? await updateHazard(editItem.id, { ...payload, id: editItem.id })
          : await createHazard(payload)

      // Merge API response with form-derived values so fields the API may not
      // echo back (source, controls, etc.) are always reflected in the UI.
      const merged: HazardListItem = {
        ...(editItem ?? {}),
        ...apiResult,
        source: apiResult.source ?? form.source ?? editItem?.source,
        controls:
          apiResult.controls && apiResult.controls.length > 0
            ? apiResult.controls
            : form.controls.map(c => ({
                controlType: c.controlType,
                description: c.description,
                descriptionAr: c.descriptionAr,
                requiredPPE: c.requiredPPE ?? []
              }))
      } as HazardListItem

      onSuccess(merged)
      onClose()
    } catch (err: any) {
      setStepError(err?.response?.data?.message || err?.message || 'Failed to save hazard.')
    } finally {
      setSaving(false)
    }
  }

  // ── Step content map ──────────────────────────────────────────────────────

  const stepContent = [
    <HazardStepBasicInfo key='basic' form={form} patch={patch} />,
    <HazardStepRiskLink key='link' form={form} patch={patch} />,
    <HazardStepControls key='controls' form={form} patch={patch} />,
    <HazardStepReview key='review' form={form} />
  ]

  return (
    <Modal open={open} onClose={saving ? undefined : onClose}>
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: { xs: '96%', sm: '92%', md: '85%', lg: '78%' },
          maxWidth: 1100,
          maxHeight: '92vh',
          bgcolor: 'background.paper',
          borderRadius: 2,
          boxShadow: 24,
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* ── Header ── */}
        <Box
          sx={{
            px: 3,
            py: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            flexShrink: 0
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                bgcolor: 'warning.lighter',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <i className='ri-alert-line' style={{ fontSize: 18, color: 'var(--mui-palette-warning-main)' }} />
            </Box>
            <Box>
              <Typography variant='h6' fontWeight={700}>
                {isEdit ? 'Edit Hazard' : 'Create Hazard'}
              </Typography>
              <Typography variant='caption' color='text.secondary'>
                {isEdit ? `Editing ${editItem?.hazardNumber ?? ''}` : 'New hazard identification record'}
              </Typography>
            </Box>
          </Box>
          <IconButton onClick={onClose} disabled={saving} size='small'>
            <i className='ri-close-line' style={{ fontSize: 20 }} />
          </IconButton>
        </Box>

        {/* ── Stepper ── */}
        <Box
          sx={{
            px: 3,
            pt: 2.5,
            pb: 2,
            borderBottom: '1px solid',
            borderColor: 'divider',
            flexShrink: 0,
            direction: 'ltr'
          }}
        >
          <Stepper activeStep={step} alternativeLabel>
            {STEPS.map((label, i) => (
              <Step key={label} completed={step > i}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </Box>

        {/* ── Content ── */}
        <Box sx={{ flex: 1, overflowY: 'auto', px: 3, py: 2.5, minHeight: 0 }}>
          {stepError && (
            <Alert severity='error' onClose={() => setStepError(null)} sx={{ mb: 2.5 }}>
              {stepError}
            </Alert>
          )}
          {stepContent[step]}
        </Box>

        {/* ── Footer navigation ── */}
        <Divider />
        <Box
          sx={{
            px: 3,
            py: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
            bgcolor: 'background.paper'
          }}
        >
          <Typography variant='caption' color='text.disabled'>
            Step {step + 1} of {STEPS.length}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1.5 }}>
            <Button
              variant='outlined'
              disabled={saving}
              onClick={step === 0 ? onClose : handleBack}
              startIcon={<i className={step === 0 ? 'ri-close-line' : 'ri-arrow-left-line'} />}
              sx={{ textTransform: 'none' }}
            >
              {step === 0 ? 'Cancel' : 'Back'}
            </Button>

            {step < STEPS.length - 1 ? (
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
                onClick={handleSubmit}
                disabled={saving}
                startIcon={saving ? <CircularProgress size={15} color='inherit' /> : <i className='ri-save-line' />}
                sx={{ textTransform: 'none', minWidth: 140 }}
              >
                {saving ? 'Saving…' : isEdit ? 'Update Hazard' : 'Create Hazard'}
              </Button>
            )}
          </Box>
        </Box>
      </Box>
    </Modal>
  )
}

export default HazardModal
