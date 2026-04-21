'use client'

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
import type { HazardListItem } from '@/services/hazardService'
import { createHazardAction, updateHazardAction } from '@/server/actions/hazardActions'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import HazardStepBasicInfo from './steps/HazardStepBasicInfo'
import HazardStepRiskLink from './steps/HazardStepRiskLink'
import HazardStepControls from './steps/HazardStepControls'
import HazardStepReview from './steps/HazardStepReview'
import type { HazardFormState } from './types'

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
}

const HazardModal = ({ open, editItem, onClose, onSuccess }: Props) => {
  const isEdit = !!editItem
  const t = useRiskTranslations()
  const m = t?.hazard?.modal

  const [step, setStep] = useState(0)
  const [form, setForm] = useState<HazardFormState>(emptyForm())
  const [saving, setSaving] = useState(false)
  const [stepError, setStepError] = useState<string | null>(null)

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

  const STEPS = [
    m?.steps?.basicInfo ?? 'Basic Info',
    m?.steps?.riskLinking ?? 'Risk Linking',
    m?.steps?.controls ?? 'Controls',
    m?.steps?.review ?? 'Review & Submit'
  ]

  const validateStep = (s: number): string | null => {
    if (s === 0) {
      if (!form.hazardType.trim()) return m?.validation?.hazardTypeRequired ?? 'Hazard Type (EN) is required.'
      if (!form.description.trim()) return m?.validation?.descriptionRequired ?? 'Description (EN) is required.'
      return null
    }
    if (s === 2) {
      for (let i = 0; i < form.controls.length; i++) {
        if (!form.controls[i].description.trim())
          return (m?.validation?.controlDescRequired ?? 'Control {n}: description is required.').replace(
            '{n}',
            String(i + 1)
          )
      }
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
    setStep(s => s + 1)
  }

  const handleBack = () => {
    setStepError(null)
    setStep(s => s - 1)
  }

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

      const actionResult =
        isEdit && editItem
          ? await updateHazardAction(editItem.id, { ...payload, id: editItem.id })
          : await createHazardAction(payload)
      if (!actionResult.success || !actionResult.data) throw new Error(actionResult.error ?? 'Failed to save hazard.')
      const apiResult = actionResult.data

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
      setStepError(err?.response?.data?.message || err?.message || m?.saveFailed || 'Failed to save hazard.')
    } finally {
      setSaving(false)
    }
  }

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
        {/* Header */}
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
                {isEdit ? (m?.editTitle ?? 'Edit Hazard') : (m?.createTitle ?? 'Create Hazard')}
              </Typography>
              <Typography variant='caption' color='text.secondary'>
                {isEdit
                  ? (m?.editingSubtitle ?? 'Editing {number}').replace('{number}', editItem?.hazardNumber ?? '')
                  : (m?.newSubtitle ?? 'New hazard identification record')}
              </Typography>
            </Box>
          </Box>
          <IconButton onClick={onClose} disabled={saving} size='small'>
            <i className='ri-close-line' style={{ fontSize: 20 }} />
          </IconButton>
        </Box>

        {/* Stepper */}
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

        {/* Content */}
        <Box sx={{ flex: 1, overflowY: 'auto', px: 3, py: 2.5, minHeight: 0 }}>
          {stepError && (
            <Alert severity='error' onClose={() => setStepError(null)} sx={{ mb: 2.5 }}>
              {stepError}
            </Alert>
          )}
          {stepContent[step]}
        </Box>

        {/* Footer */}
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
            {(m?.stepIndicator ?? 'Step {current} of {total}')
              .replace('{current}', String(step + 1))
              .replace('{total}', String(STEPS.length))}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1.5 }}>
            <Button
              variant='outlined'
              disabled={saving}
              onClick={step === 0 ? onClose : handleBack}
              startIcon={<i className={step === 0 ? 'ri-close-line' : 'ri-arrow-left-line'} />}
              sx={{ textTransform: 'none' }}
            >
              {step === 0 ? (m?.cancel ?? 'Cancel') : (m?.back ?? 'Back')}
            </Button>

            {step < STEPS.length - 1 ? (
              <Button
                variant='contained'
                onClick={handleNext}
                endIcon={<i className='ri-arrow-right-line' />}
                sx={{ textTransform: 'none' }}
              >
                {m?.next ?? 'Next'}
              </Button>
            ) : (
              <Button
                variant='contained'
                onClick={handleSubmit}
                disabled={saving}
                startIcon={saving ? <CircularProgress size={15} color='inherit' /> : <i className='ri-save-line' />}
                sx={{ textTransform: 'none', minWidth: 140 }}
              >
                {saving
                  ? (m?.saving ?? 'Saving…')
                  : isEdit
                    ? (m?.updateButton ?? 'Update Hazard')
                    : (m?.createButton ?? 'Create Hazard')}
              </Button>
            )}
          </Box>
        </Box>
      </Box>
    </Modal>
  )
}

export default HazardModal
