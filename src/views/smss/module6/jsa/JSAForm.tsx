'use client'

/**
 * JSAForm — Create / Edit
 *
 * Payload is 100% compatible with POST /api/Risk/jsas.
 * Hazards are selected from the Hazard Registry (GET /Risk/hazards).
 * When a hazard has a riskRegisterId, the linked Risk is auto-fetched
 * and its controlMeasures are suggested as starting controls.
 * The JSA submission payload never includes the full risk object —
 * only hazardType, description, and controls[] are sent.
 */

import { useState, useEffect, useRef, useCallback } from 'react'

import { Box, Button, Alert, CircularProgress, Divider, Snackbar } from '@mui/material'

import JSAWizard from './JSAWizard'
import { getHazardsList } from '@/services/jsaService'
import type { JSAResponse, HazardListItem } from '@/services/jsaService'
import { getRiskById } from '@/services/riskService'
import type { RiskDataType } from '@/services/riskService'
import { getRiskLookup } from '@/services/riskLookupCache'
import { getDepartmentsCached } from '@/services/sharedCacheUtils'
import { createJSAAction, updateJSAAction } from '@/server/actions/jsaActions'
import { linkHazardToRiskAction } from '@/server/actions/hazardActions'
import type { Site } from '@/services/sitesService'
import { ControlType } from '@/types/risk/enums'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import JSAFormGeneralInfo from './components/JSAFormGeneralInfo'
import JSAFormStepsHazards from './components/JSAFormStepsHazards'
import JSAFormControls from './components/JSAFormControls'
import JSAFormReview from './components/JSAFormReview'

// ---------------------------------------------------------------------------
// Local form-state types
// ---------------------------------------------------------------------------

export interface FormControl {
  _key: string
  id?: string
  controlType: number
  description: string
  descriptionAr: string
  requiredPPE: string[]
  ppeInput: string
}

export interface FormHazard {
  _key: string
  id?: string
  hazardId?: string
  riskRegisterId?: string | null
  hazardType: string
  hazardTypeAr: string
  description: string
  descriptionAr: string
  linkedRisk?: RiskDataType | null
  riskLoading: boolean
  riskError: boolean
  controls: FormControl[]
  expanded: boolean
}

export interface FormStep {
  _key: string
  id?: string
  stepNumber: number
  description: string
  descriptionAr: string
  hazards: FormHazard[]
  expanded: boolean
}

// ---------------------------------------------------------------------------
// Factories
// ---------------------------------------------------------------------------

let _seq = 0
const uid = () => `k${++_seq}`

const newControl = (overrides?: Partial<FormControl>): FormControl => ({
  _key: uid(),
  controlType: ControlType.AdministrativeControls,
  description: '',
  descriptionAr: '',
  requiredPPE: [],
  ppeInput: '',
  ...overrides
})

const newHazard = (): FormHazard => ({
  _key: uid(),
  hazardType: '',
  hazardTypeAr: '',
  description: '',
  descriptionAr: '',
  riskLoading: false,
  riskError: false,
  controls: [],
  expanded: true
})

const newStep = (n: number): FormStep => ({
  _key: uid(),
  stepNumber: n,
  description: '',
  descriptionAr: '',
  hazards: [],
  expanded: true
})

// ---------------------------------------------------------------------------
// Hydrate edit data
// ---------------------------------------------------------------------------

function hydrateSteps(editJSA: JSAResponse): FormStep[] {
  return (editJSA.steps ?? []).map(s => ({
    _key: uid(),
    id: s.id,
    stepNumber: s.stepNumber,
    description: s.description,
    descriptionAr: s.descriptionAr,
    expanded: true,
    hazards: (s.hazards ?? []).map(h => ({
      _key: uid(),
      id: h.id,
      hazardType: h.hazardType,
      hazardTypeAr: h.hazardTypeAr,
      description: h.description,
      descriptionAr: h.descriptionAr,
      riskLoading: false,
      riskError: false,
      expanded: true,
      controls: (h.controls ?? []).map(c => ({
        _key: uid(),
        id: c.id,
        controlType: c.controlType,
        description: c.description,
        descriptionAr: c.descriptionAr,
        requiredPPE: c.requiredPPE ?? [],
        ppeInput: ''
      }))
    }))
  }))
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

type Props = {
  editJSA?: JSAResponse | null
  onSuccess: (jsa: JSAResponse) => void
  onCancel: () => void
  useWizard?: boolean
  open?: boolean

  /** SSR-provided lookups — avoids client-side fetch on open */
  ssrDepartments?: { id: string; name: string }[]
  ssrSites?: Site[]
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

const JSAForm = ({
  editJSA,
  onSuccess,
  onCancel,
  useWizard = false,
  open = true,
  ssrDepartments = [],
  ssrSites = []
}: Props) => {
  const t = useRiskTranslations()
  const j = t?.jsa
  const f = j?.form ?? {}
  const ct = t?.enums?.controlType

  const CONTROL_TYPE_OPTIONS = [
    { value: ControlType.Elimination, label: ct?.['0'] ?? 'Elimination' },
    { value: ControlType.Substitution, label: ct?.['1'] ?? 'Substitution' },
    { value: ControlType.EngineeringControls, label: ct?.['2'] ?? 'Engineering Controls' },
    { value: ControlType.AdministrativeControls, label: ct?.['3'] ?? 'Administrative Controls' },
    { value: ControlType.PPE, label: ct?.['4'] ?? 'PPE' }
  ]

  // Header state
  const [taskName, setTaskName] = useState(editJSA?.taskName ?? '')
  const [taskNameAr, setTaskNameAr] = useState(editJSA?.taskNameAr ?? '')
  const [selectedSite, setSelectedSite] = useState<Site | null>(null)
  const [selectedDept, setSelectedDept] = useState<{ id: string; name: string } | null>(null)

  // Steps
  const [steps, setSteps] = useState<FormStep[]>(editJSA ? hydrateSteps(editJSA) : [newStep(1)])

  // Lookups — departments/sites seeded from SSR props with CSR fallback
  const [departments, setDepartments] = useState<{ id: string; name: string }[]>(ssrDepartments)
  const [sites, setSites] = useState<Site[]>(ssrSites)
  const [hazardsList, setHazardsList] = useState<HazardListItem[]>([])
  const [loadingLookups, setLoadingLookups] = useState(false)

  const riskCache = useRef<Record<string, RiskDataType>>({})

  const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  // Fetch hazards always; departments/sites only if SSR props are empty
  useEffect(() => {
    setLoadingLookups(true)

    const fetches: Promise<void>[] = [
      getHazardsList()
        .then(h => setHazardsList(h ?? []))
        .catch(() => {})
    ]

    if (ssrDepartments.length === 0) {
      fetches.push(
        getDepartmentsCached().then(d => {
          if (d.length > 0) setDepartments(d)
        })
      )
    }

    if (ssrSites.length === 0) {
      fetches.push(
        import('@/services/sitesService')
          .then(m => m.getSites())
          .then(s => {
            if (s.length > 0) setSites(s)
          })
          .catch(() => {})
      )
    }

    Promise.all(fetches).finally(() => setLoadingLookups(false))
  }, [])

  useEffect(() => {
    if (!editJSA) return
    if (editJSA.locationId && sites.length > 0) setSelectedSite(sites.find(s => s.id === editJSA.locationId) ?? null)
    if (editJSA.departmentId && departments.length > 0)
      setSelectedDept(departments.find(d => d.id === editJSA.departmentId) ?? null)
  }, [editJSA, sites, departments])

  // ── Risk fetch helper (cached) ──────────────────────────────────────────

  const fetchRiskForHazard = useCallback(async (stepKey: string, hazardKey: string, riskId: string) => {
    if (riskCache.current[riskId]) {
      updateHazardInner(stepKey, hazardKey, {
        linkedRisk: riskCache.current[riskId],
        riskLoading: false,
        riskError: false
      })
      
return
    }

    updateHazardInner(stepKey, hazardKey, { riskLoading: true, riskError: false, linkedRisk: null })

    try {
      const risk = await getRiskById(riskId)

      riskCache.current[riskId] = risk
      updateHazardInner(stepKey, hazardKey, { linkedRisk: risk, riskLoading: false, riskError: false })
    } catch {
      updateHazardInner(stepKey, hazardKey, { riskLoading: false, riskError: true, linkedRisk: null })
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Step helpers ────────────────────────────────────────────────────────

  const addStep = () => setSteps(prev => [...prev, newStep(prev.length + 1)])

  const removeStep = (key: string) =>
    setSteps(prev => prev.filter(s => s._key !== key).map((s, i) => ({ ...s, stepNumber: i + 1 })))

  const updateStep = (key: string, patch: Partial<FormStep>) =>
    setSteps(prev => prev.map(s => (s._key === key ? { ...s, ...patch } : s)))

  // ── Hazard helpers ──────────────────────────────────────────────────────

  const updateHazardInner = (stepKey: string, hazardKey: string, patch: Partial<FormHazard>) =>
    setSteps(prev =>
      prev.map(s =>
        s._key !== stepKey ? s : { ...s, hazards: s.hazards.map(h => (h._key === hazardKey ? { ...h, ...patch } : h)) }
      )
    )

  const addHazard = (stepKey: string) =>
    setSteps(prev => prev.map(s => (s._key !== stepKey ? s : { ...s, hazards: [...s.hazards, newHazard()] })))

  const removeHazard = (stepKey: string, hazardKey: string) =>
    setSteps(prev =>
      prev.map(s => (s._key !== stepKey ? s : { ...s, hazards: s.hazards.filter(h => h._key !== hazardKey) }))
    )

  const onHazardSelect = (stepKey: string, hazardKey: string, hazard: HazardListItem | null) => {
    if (!hazard) {
      updateHazardInner(stepKey, hazardKey, {
        hazardId: undefined,
        riskRegisterId: null,
        hazardType: '',
        hazardTypeAr: '',
        description: '',
        descriptionAr: '',
        linkedRisk: null,
        riskLoading: false,
        riskError: false,
        controls: []
      })
      
return
    }

    updateHazardInner(stepKey, hazardKey, {
      hazardId: hazard.id,
      riskRegisterId: hazard.riskRegisterId ?? null,
      hazardType: hazard.hazardType,
      hazardTypeAr: hazard.hazardTypeAr,
      description: hazard.description,
      descriptionAr: hazard.descriptionAr,
      linkedRisk: null,
      riskLoading: false,
      riskError: false
    })

    if (hazard.riskRegisterId) {
      fetchRiskForHazard(stepKey, hazardKey, hazard.riskRegisterId)
    }
  }

  const suggestControlsFromRisk = (stepKey: string, hazardKey: string, risk: RiskDataType) => {
    const measures: any[] = risk.controlMeasures ?? []

    if (measures.length === 0) return

    const suggested: FormControl[] = measures.map(m =>
      newControl({
        controlType: m.controlType ?? ControlType.AdministrativeControls,
        description: m.description ?? '',
        descriptionAr: m.descriptionAr ?? '',
        requiredPPE: m.requiredPPE ?? []
      })
    )

    setSteps(prev =>
      prev.map(s =>
        s._key !== stepKey
          ? s
          : {
              ...s,
              hazards: s.hazards.map(h =>
                h._key !== hazardKey ? h : { ...h, controls: [...h.controls, ...suggested] }
              )
            }
      )
    )
  }

  // ── Manual risk link ────────────────────────────────────────────────────

  const [linkingHazardKey, setLinkingHazardKey] = useState<string | null>(null)
  const [risksList, setRisksList] = useState<RiskDataType[]>([])
  const [risksLoading, setRisksLoading] = useState(false)

  const openRiskLinker = async (stepKey: string, hazardKey: string) => {
    setLinkingHazardKey(`${stepKey}::${hazardKey}`)

    if (risksList.length === 0) {
      setRisksLoading(true)

      try {
        const items = await getRiskLookup()

        setRisksList(items as any)
      } catch {
        /* silent */
      } finally {
        setRisksLoading(false)
      }
    }
  }

  const handleManualRiskLink = async (stepKey: string, hazardKey: string, hazardId: string, risk: RiskDataType) => {
    try {
      const result = await linkHazardToRiskAction(hazardId, risk.id)

      if (!result.success) throw new Error(result.error)
      riskCache.current[risk.id] = risk
      updateHazardInner(stepKey, hazardKey, {
        riskRegisterId: risk.id,
        linkedRisk: risk,
        riskLoading: false,
        riskError: false
      })
      setLinkingHazardKey(null)
      setToast({
        open: true,
        message: (f.hazardLinkedSuccess ?? 'Hazard linked to {riskNumber}').replace('{riskNumber}', risk.riskNumber),
        severity: 'success'
      })
    } catch {
      setToast({
        open: true,
        message: f.hazardLinkFailed ?? 'Failed to link hazard to risk. Please retry.',
        severity: 'error'
      })
    }
  }

  // ── Control helpers ─────────────────────────────────────────────────────

  const addControl = (stepKey: string, hazardKey: string) =>
    setSteps(prev =>
      prev.map(s =>
        s._key !== stepKey
          ? s
          : {
              ...s,
              hazards: s.hazards.map(h =>
                h._key !== hazardKey ? h : { ...h, controls: [...h.controls, newControl()] }
              )
            }
      )
    )

  const removeControl = (stepKey: string, hazardKey: string, ctrlKey: string) =>
    setSteps(prev =>
      prev.map(s =>
        s._key !== stepKey
          ? s
          : {
              ...s,
              hazards: s.hazards.map(h =>
                h._key !== hazardKey ? h : { ...h, controls: h.controls.filter(c => c._key !== ctrlKey) }
              )
            }
      )
    )

  const updateControl = (stepKey: string, hazardKey: string, ctrlKey: string, patch: Partial<FormControl>) =>
    setSteps(prev =>
      prev.map(s =>
        s._key !== stepKey
          ? s
          : {
              ...s,
              hazards: s.hazards.map(h =>
                h._key !== hazardKey
                  ? h
                  : { ...h, controls: h.controls.map(c => (c._key === ctrlKey ? { ...c, ...patch } : c)) }
              )
            }
      )
    )

  const addPPETag = (stepKey: string, hazardKey: string, ctrlKey: string, value: string) => {
    const trimmed = value.trim()

    if (!trimmed) return
    setSteps(prev =>
      prev.map(s =>
        s._key !== stepKey
          ? s
          : {
              ...s,
              hazards: s.hazards.map(h =>
                h._key !== hazardKey
                  ? h
                  : {
                      ...h,
                      controls: h.controls.map(c =>
                        c._key !== ctrlKey || c.requiredPPE.includes(trimmed)
                          ? c
                          : { ...c, requiredPPE: [...c.requiredPPE, trimmed], ppeInput: '' }
                      )
                    }
              )
            }
      )
    )
  }

  const removePPETag = (stepKey: string, hazardKey: string, ctrlKey: string, tag: string) =>
    setSteps(prev =>
      prev.map(s =>
        s._key !== stepKey
          ? s
          : {
              ...s,
              hazards: s.hazards.map(h =>
                h._key !== hazardKey
                  ? h
                  : {
                      ...h,
                      controls: h.controls.map(c =>
                        c._key !== ctrlKey ? c : { ...c, requiredPPE: c.requiredPPE.filter(p => p !== tag) }
                      )
                    }
              )
            }
      )
    )

  // ── Validation + Submit ─────────────────────────────────────────────────

  const validate = (): string | null => {
    if (!taskName.trim()) return f.taskNameEn ? `${f.taskNameEn} is required.` : 'Task name (EN) is required.'
    if (steps.length === 0) return f.noStepsYet ?? 'At least one step is required.'

    for (let si = 0; si < steps.length; si++) {
      const s = steps[si]

      if (!s.description.trim()) return `Step ${si + 1}: description is required.`

      for (let hi = 0; hi < s.hazards.length; hi++) {
        const h = s.hazards[hi]

        if (!h.description.trim()) return `Step ${si + 1} › Hazard ${hi + 1}: description is required.`

        for (let ci = 0; ci < h.controls.length; ci++) {
          const c = h.controls[ci]

          if (!c.description.trim())
            return `Step ${si + 1} › Hazard ${hi + 1} › Control ${ci + 1}: description is required.`
          if (c.controlType === undefined || c.controlType === null || isNaN(Number(c.controlType)))
            return `Step ${si + 1} › Hazard ${hi + 1} › Control ${ci + 1}: control type is required.`
        }
      }
    }

    
return null
  }

  const handleSubmit = async () => {
    setError(null)
    const ve = validate()

    if (ve) {
      setError(ve)
      
return
    }

    const payload = {
      taskName,
      taskNameAr: taskNameAr || undefined,
      locationId: selectedSite?.id ?? null,
      departmentId: selectedDept?.id ?? null,
      steps: steps.map((s, si) => ({
        ...(s.id ? { id: s.id } : {}),
        stepNumber: si + 1,
        description: s.description,
        descriptionAr: s.descriptionAr || undefined,
        hazards: s.hazards.map(h => ({
          ...(h.id ? { id: h.id } : {}),
          hazardType: h.hazardType || undefined,
          hazardTypeAr: h.hazardTypeAr || undefined,
          description: h.description,
          descriptionAr: h.descriptionAr || undefined,
          controls: h.controls.map(c => ({
            ...(c.id ? { id: c.id } : {}),
            controlType: Number(c.controlType),
            description: c.description,
            descriptionAr: c.descriptionAr || undefined,
            requiredPPE: Array.isArray(c.requiredPPE) ? c.requiredPPE : []
          }))
        }))
      }))
    }

    setSaving(true)

    try {
      const actionResult = editJSA
        ? await updateJSAAction(editJSA.id, {
            ...payload,
            id: editJSA.id,
            jsaNumber: editJSA.jsaNumber,
            status: editJSA.status,
            statusName: editJSA.statusName,
            statusColor: editJSA.statusColor,
            approvedById: editJSA.approvedById,
            approvedByName: editJSA.approvedByName,
            approvedAt: editJSA.approvedAt,
            locationName: editJSA.locationName,
            departmentName: editJSA.departmentName,
            createdById: editJSA.createdById,
            createdByName: editJSA.createdByName,
            createdAt: editJSA.createdAt,
            updatedAt: editJSA.updatedAt
          })
        : await createJSAAction(payload)

      if (!actionResult.success || !actionResult.data) throw new Error(actionResult.error ?? 'Failed to save JSA.')
      onSuccess(actionResult.data)
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || f.saveError || 'Failed to save JSA.')
    } finally {
      setSaving(false)
    }
  }

  // ── Per-step validation (wizard mode) ─────────────────────────────────

  const validateStep = (step: number): string | null => {
    if (step === 0) {
      if (!taskName.trim()) return f.taskNameEn ? `${f.taskNameEn} is required.` : 'Task name (EN) is required.'
      
return null
    }

    if (step === 1) {
      if (steps.length === 0) return f.noStepsYet ?? 'At least one step is required.'

      for (let si = 0; si < steps.length; si++) {
        if (!steps[si].description.trim()) return `Step ${si + 1}: description is required.`
      }

      
return null
    }

    if (step === 2) {
      for (let si = 0; si < steps.length; si++) {
        for (let hi = 0; hi < steps[si].hazards.length; hi++) {
          if (!steps[si].hazards[hi].description.trim())
            return `Step ${si + 1} › Hazard ${hi + 1}: description is required.`
        }
      }

      
return null
    }

    if (step === 3) {
      for (let si = 0; si < steps.length; si++) {
        for (let hi = 0; hi < steps[si].hazards.length; hi++) {
          for (let ci = 0; ci < steps[si].hazards[hi].controls.length; ci++) {
            const c = steps[si].hazards[hi].controls[ci]

            if (!c.description.trim())
              return `Step ${si + 1} › Hazard ${hi + 1} › Control ${ci + 1}: description is required.`
            if (c.controlType === undefined || c.controlType === null || isNaN(Number(c.controlType)))
              return `Step ${si + 1} › Hazard ${hi + 1} › Control ${ci + 1}: control type is required.`
          }
        }
      }

      
return null
    }

    
return null
  }

  const handleWizardSubmit = async () => {
    const ve = validate()

    if (ve) {
      setError(ve)
      throw new Error(ve)
    }

    await handleSubmit()
  }

  // ── Shared styles ───────────────────────────────────────────────────────

  const cardSx = {
    border: '1.5px solid',
    borderColor: 'divider',
    borderRadius: '14px',
    overflow: 'hidden'
  }


  // hdr uses theme-aware background — works in both light and dark mode
  const hdr = (_bg: string) => ({
    px: 2.5,
    py: 1.5,
    bgcolor: 'action.hover',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottom: '1px solid',
    borderColor: 'divider'
  })

  // ── Shared props for sub-components ────────────────────────────────────

  const sharedStepsHazardsProps = {
    f: f as any,
    steps,
    hazardsList,
    loadingLookups,
    linkingHazardKey,
    risksList,
    risksLoading,
    controlTypeOptions: CONTROL_TYPE_OPTIONS,
    cardSx,
    hdr,
    onAddStep: addStep,
    onRemoveStep: removeStep,
    onUpdateStep: updateStep,
    onAddHazard: addHazard,
    onRemoveHazard: removeHazard,
    onUpdateHazard: updateHazardInner,
    onHazardSelect,
    onSuggestControls: suggestControlsFromRisk,
    onOpenRiskLinker: openRiskLinker,
    onManualRiskLink: handleManualRiskLink,
    onCancelRiskLink: () => setLinkingHazardKey(null),
    onAddControl: addControl,
    onRemoveControl: removeControl,
    onUpdateControl: updateControl,
    onAddPPETag: addPPETag,
    onRemovePPETag: removePPETag
  }

  const sharedControlsProps = {
    f: f as any,
    steps,
    controlTypeOptions: CONTROL_TYPE_OPTIONS,
    cardSx,
    hdr,
    onAddControl: addControl,
    onRemoveControl: removeControl,
    onUpdateControl: updateControl,
    onAddPPETag: addPPETag,
    onRemovePPETag: removePPETag
  }

  const sharedGeneralInfoProps = {
    f: f as any,
    taskName,
    taskNameAr,
    departments,
    sites,
    selectedDept,
    selectedSite,
    loadingLookups,
    error,
    onTaskName: setTaskName,
    onTaskNameAr: setTaskNameAr,
    onDept: setSelectedDept,
    onSite: setSelectedSite
  }

  const sharedReviewProps = {
    f: f as any,
    taskName,
    taskNameAr,
    selectedDept,
    selectedSite,
    steps,
    controlTypeOptions: CONTROL_TYPE_OPTIONS,
    cardSx,
    hdr
  }

  // ── Wizard mode ─────────────────────────────────────────────────────────

  if (useWizard) {
    const stepRenderers = [
      () => <JSAFormGeneralInfo {...sharedGeneralInfoProps} />,
      () => <JSAFormStepsHazards {...sharedStepsHazardsProps} showControls={false} stepsOnly />,
      () => <JSAFormStepsHazards {...sharedStepsHazardsProps} showControls={false} hazardsOnly />,
      () => <JSAFormControls {...sharedControlsProps} />,
      () => <JSAFormReview {...sharedReviewProps} />
    ]

    return (
      <>
        <JSAWizard
          open={open}
          renderStep={step => stepRenderers[step]?.() ?? null}
          onSubmit={handleWizardSubmit}
          onCancel={onCancel}
          validateStep={validateStep}
          saving={saving}
          isEdit={!!editJSA}
          w={j?.wizard as any}
        />
        <Snackbar open={toast.open} autoHideDuration={4000} onClose={() => setToast(t => ({ ...t, open: false }))}>
          <Alert severity={toast.severity} onClose={() => setToast(t => ({ ...t, open: false }))}>
            {toast.message}
          </Alert>
        </Snackbar>
      </>
    )
  }

  // ── Flat mode (used in Edit dialogs from list & detail) ─────────────────

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {error && (
        <Alert severity='error' onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <JSAFormGeneralInfo {...sharedGeneralInfoProps} />

      <JSAFormStepsHazards {...sharedStepsHazardsProps} />

      <Divider />
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
        <Button variant='outlined' onClick={onCancel} disabled={saving}>
          {f.cancel ?? 'Cancel'}
        </Button>
        <PermissionGate permission={PERMISSIONS.JSA.EDIT}>
        <Button
          variant='contained'
          onClick={handleSubmit}
          disabled={saving}
          startIcon={saving ? <CircularProgress size={16} color='inherit' /> : <i className='ri-save-line' />}
        >
          {editJSA ? (f.updateJsa ?? 'Update JSA') : (f.createJsa ?? 'Create JSA')}
        </Button>
        </PermissionGate>
      </Box>

      <Snackbar open={toast.open} autoHideDuration={4000} onClose={() => setToast(t => ({ ...t, open: false }))}>
        <Alert severity={toast.severity} onClose={() => setToast(t => ({ ...t, open: false }))}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default JSAForm
