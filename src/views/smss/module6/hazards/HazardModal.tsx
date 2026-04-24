'use client'

import { useState, useEffect, useCallback } from 'react'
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
import { createHazardAction, updateHazardAction } from '@/server/actions/hazardActions'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import ModalHeader from '../list/components/ModalHeader'
import ModalFooter from '../list/components/ModalFooter'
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

  useEffect(() => {
    if (open) {
      setStep(0)
      setStepError(null)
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
    m?.steps?.controls ?? 'Controls',
    m?.steps?.review ?? 'Review'
  ]

  const validateStep = (s: number): string | null => {
    if (s === 0) {
      if (!form.hazardType.trim()) return m?.validation?.hazardTypeRequired ?? 'Hazard Type (EN) is required.'
      if (!form.description.trim()) return m?.validation?.descriptionRequired ?? 'Description (EN) is required.'
      return null
    }
    if (s === 3) {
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
                id: editItem.controls!.find(ec => ec.controlType === c.controlType && ec.description === c.description)!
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

      // The API response (HazardListItem) may not include riskTitle/riskTitleAr/riskNumber
      // (backend DTO gap). We preserve them from the form state and the linked risk object
      // so the table row immediately reflects the correct linked risk after save.
      const linkedRiskData = form.linkedRisk ?? null
      const merged: HazardListItem = {
        ...(editItem ?? {}),
        ...actionResult.data,
        // Preserve riskRegisterId from form if API response omits it
        riskRegisterId: actionResult.data.riskRegisterId ?? form.riskRegisterId ?? editItem?.riskRegisterId ?? null,
        // Preserve enriched risk name fields from the linked risk object
        riskTitle: actionResult.data.riskTitle ?? linkedRiskData?.title ?? editItem?.riskTitle ?? null,
        riskTitleAr: actionResult.data.riskTitleAr ?? linkedRiskData?.titleAr ?? editItem?.riskTitleAr ?? null,
        riskNumber: actionResult.data.riskNumber ?? linkedRiskData?.riskNumber ?? editItem?.riskNumber ?? null,
        source: actionResult.data.source ?? form.source ?? editItem?.source,
        controls:
          actionResult.data.controls && actionResult.data.controls.length > 0
            ? actionResult.data.controls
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
    <HazardStepBasicInfo key='basic' form={form} patch={patch} sites={sites} showIdentityOnly />,
    <HazardStepBasicInfo key='task' form={form} patch={patch} sites={sites} showTaskConsequenceOnly />,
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
        <ModalHeader isEdit={isEdit} onClose={onClose} />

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
        <ModalFooter
          currentStep={step}
          steps={STEPS}
          isStepValid={() => validateStep(step) === null}
          loading={saving}
          onBack={handleBack}
          onNext={handleNext}
          onClose={onClose}
          onSubmit={handleSubmit}
          isEdit={isEdit}
        />
      </Box>
    </Modal>
  )
}

export default HazardModal
