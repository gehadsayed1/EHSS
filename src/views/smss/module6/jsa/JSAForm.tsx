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
import {
  Box,
  Typography,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Divider,
  IconButton,
  Tooltip,
  Autocomplete,
  Chip,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Paper,
  Collapse,
  Snackbar,
  Card,
  CardContent
} from '@mui/material'
import JSAWizard from './JSAWizard'
import { createJSA, updateJSA, getHazardsList, linkHazardToRisk } from '@/services/jsaService'
import type { JSAResponse, HazardListItem } from '@/services/jsaService'
import { getRiskById } from '@/services/riskService'
import type { RiskDataType } from '@/services/riskService'
import { getDepartments } from '@/services/departmentService'
import { getSites } from '@/services/sitesService'
import type { Site } from '@/services/sitesService'
import { ControlType } from '@/types/risk/enums'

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
  // Selected from registry
  hazardId?: string
  riskRegisterId?: string | null
  // Populated from selected hazard (editable)
  hazardType: string
  hazardTypeAr: string
  description: string
  descriptionAr: string
  // Linked risk (runtime only — never sent to API)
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
// ControlType options
// ---------------------------------------------------------------------------

const CONTROL_TYPE_OPTIONS = [
  { value: ControlType.Elimination, label: 'Elimination' },
  { value: ControlType.Substitution, label: 'Substitution' },
  { value: ControlType.EngineeringControls, label: 'Engineering Controls' },
  { value: ControlType.AdministrativeControls, label: 'Administrative Controls' },
  { value: ControlType.PPE, label: 'PPE' }
]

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
  /** When true, renders the form inside a 4-step Stepper wizard */
  useWizard?: boolean
}

// ---------------------------------------------------------------------------
// RiskPreviewPanel — read-only, shown when a hazard has a linked risk
// ---------------------------------------------------------------------------

const RiskPreviewPanel = ({
  risk,
  loading,
  error
}: {
  risk?: RiskDataType | null
  loading: boolean
  error: boolean
}) => {
  if (loading) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 1 }}>
        <CircularProgress size={14} />
        <Typography variant='caption' color='text.secondary'>
          Loading risk details…
        </Typography>
      </Box>
    )
  }
  if (error) {
    return (
      <Box sx={{ py: 1, px: 1.5, bgcolor: 'warning.lighter', borderRadius: 1 }}>
        <Typography variant='caption' color='warning.dark'>
          <i className='ri-error-warning-line' style={{ marginRight: 4 }} />
          Risk details unavailable
        </Typography>
      </Box>
    )
  }
  if (!risk) return null

  return (
    <Box sx={{ bgcolor: 'info.lighter', borderRadius: 1, p: 1.5, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
        <Typography variant='caption' fontWeight={700} color='info.dark'>
          <i className='ri-links-line' style={{ marginRight: 4 }} />
          Linked Risk
        </Typography>
        <Chip
          label={risk.riskNumber}
          size='small'
          color='info'
          variant='outlined'
          sx={{ fontSize: '0.68rem', height: 18 }}
        />
        {risk.statusName && (
          <Chip label={risk.statusName} size='small' variant='outlined' sx={{ fontSize: '0.68rem', height: 18 }} />
        )}
      </Box>
      <Typography variant='body2' fontWeight={600}>
        {risk.title}
      </Typography>
      {risk.titleAr && (
        <Typography variant='caption' color='text.secondary' dir='rtl'>
          {risk.titleAr}
        </Typography>
      )}
      {risk.description && (
        <Typography variant='caption' color='text.secondary' sx={{ mt: 0.25 }}>
          {risk.description}
        </Typography>
      )}
      {risk.currentControls && (
        <Box>
          <Typography variant='caption' fontWeight={600} color='text.secondary'>
            Current Controls:{' '}
          </Typography>
          <Typography variant='caption' color='text.secondary'>
            {risk.currentControls}
          </Typography>
        </Box>
      )}
      {risk.requiredControls && (
        <Box>
          <Typography variant='caption' fontWeight={600} color='text.secondary'>
            Required Controls:{' '}
          </Typography>
          <Typography variant='caption' color='text.secondary'>
            {risk.requiredControls}
          </Typography>
        </Box>
      )}
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

const JSAForm = ({ editJSA, onSuccess, onCancel, useWizard = false }: Props) => {
  // Header
  const [taskName, setTaskName] = useState(editJSA?.taskName ?? '')
  const [taskNameAr, setTaskNameAr] = useState(editJSA?.taskNameAr ?? '')
  const [selectedSite, setSelectedSite] = useState<Site | null>(null)
  const [selectedDept, setSelectedDept] = useState<{ id: string; name: string } | null>(null)
  const [expiryDate, setExpiryDate] = useState(editJSA?.expiryDate?.split('T')[0] ?? '')

  // Steps
  const [steps, setSteps] = useState<FormStep[]>(editJSA ? hydrateSteps(editJSA) : [newStep(1)])

  // Lookups
  const [departments, setDepartments] = useState<{ id: string; name: string }[]>([])
  const [sites, setSites] = useState<Site[]>([])
  const [hazardsList, setHazardsList] = useState<HazardListItem[]>([])
  const [loadingLookups, setLoadingLookups] = useState(false)

  // Risk cache: riskId → RiskDataType
  const riskCache = useRef<Record<string, RiskDataType>>({})

  // Toast
  const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  // Form
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  // ── Fetch lookups on mount ──────────────────────────────────────────────

  useEffect(() => {
    setLoadingLookups(true)
    Promise.allSettled([getDepartments(), getSites(), getHazardsList()]).then(([d, s, h]) => {
      if (d.status === 'fulfilled') setDepartments(d.value ?? [])
      if (s.status === 'fulfilled') setSites(s.value ?? [])
      if (h.status === 'fulfilled') setHazardsList(h.value ?? [])
      setLoadingLookups(false)
    })
  }, [])

  // Pre-populate dropdowns when editing
  useEffect(() => {
    if (!editJSA) return
    if (editJSA.locationId && sites.length > 0) setSelectedSite(sites.find(s => s.id === editJSA.locationId) ?? null)
    if (editJSA.departmentId && departments.length > 0)
      setSelectedDept(departments.find(d => d.id === editJSA.departmentId) ?? null)
  }, [editJSA, sites, departments])

  // ── Risk fetch helper (cached) ──────────────────────────────────────────

  const fetchRiskForHazard = useCallback(async (stepKey: string, hazardKey: string, riskId: string) => {
    // Return from cache immediately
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

  // Inner updater used by async callbacks (avoids stale closure)
  const updateHazardInner = (stepKey: string, hazardKey: string, patch: Partial<FormHazard>) =>
    setSteps(prev =>
      prev.map(s =>
        s._key !== stepKey
          ? s
          : {
              ...s,
              hazards: s.hazards.map(h => (h._key === hazardKey ? { ...h, ...patch } : h))
            }
      )
    )

  const addHazard = (stepKey: string) =>
    setSteps(prev => prev.map(s => (s._key !== stepKey ? s : { ...s, hazards: [...s.hazards, newHazard()] })))

  const removeHazard = (stepKey: string, hazardKey: string) =>
    setSteps(prev =>
      prev.map(s => (s._key !== stepKey ? s : { ...s, hazards: s.hazards.filter(h => h._key !== hazardKey) }))
    )

  /**
   * Called when user selects a hazard from the registry dropdown.
   * Populates fields from the hazard record and auto-fetches the linked risk.
   */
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

  /**
   * Auto-suggest controls from the linked risk's controlMeasures.
   * Appends them to the hazard's controls list (user can edit/remove).
   */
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
                h._key !== hazardKey
                  ? h
                  : {
                      ...h,
                      controls: [...h.controls, ...suggested]
                    }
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
        const { getRisks } = await import('@/services/riskService')
        const res = await getRisks({ PageSize: 200 })
        setRisksList(res.items ?? [])
      } catch {
        /* silent */
      } finally {
        setRisksLoading(false)
      }
    }
  }

  const handleManualRiskLink = async (stepKey: string, hazardKey: string, hazardId: string, risk: RiskDataType) => {
    try {
      await linkHazardToRisk(hazardId, risk.id)
      riskCache.current[risk.id] = risk
      updateHazardInner(stepKey, hazardKey, {
        riskRegisterId: risk.id,
        linkedRisk: risk,
        riskLoading: false,
        riskError: false
      })
      setLinkingHazardKey(null)
      setToast({ open: true, message: `Hazard linked to ${risk.riskNumber}`, severity: 'success' })
    } catch {
      setToast({ open: true, message: 'Failed to link hazard to risk. Please retry.', severity: 'error' })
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
                  : {
                      ...h,
                      controls: h.controls.map(c => (c._key === ctrlKey ? { ...c, ...patch } : c))
                    }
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
    if (!taskName.trim()) return 'Task name (EN) is required.'
    if (steps.length === 0) return 'At least one step is required.'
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

    // Build payload directly — do NOT route through mapDomainToCreatePayload
    // to avoid any field stripping or type coercion issues.
    const payload = {
      taskName,
      taskNameAr: taskNameAr || undefined,
      locationId: selectedSite?.id ?? null,
      departmentId: selectedDept?.id ?? null,
      expiryDate: expiryDate || null,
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
            // Explicit Number() cast — Select onChange can return a string
            controlType: Number(c.controlType),
            description: c.description,
            descriptionAr: c.descriptionAr || undefined,
            // Always send an array — never undefined — backend requires it
            requiredPPE: Array.isArray(c.requiredPPE) ? c.requiredPPE : []
          }))
        }))
      }))
    }

    console.log('Final JSA Payload:', JSON.stringify(payload, null, 2))

    setSaving(true)
    try {
      const result = editJSA
        ? await updateJSA(editJSA.id, {
            ...payload,
            id: editJSA.id,
            // Pass back read-only fields the PUT endpoint requires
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
        : await createJSA(payload)
      console.log('JSA Response:', result)
      onSuccess(result)
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to save JSA.')
    } finally {
      setSaving(false)
    }
  }

  // ── Per-step validation (wizard mode) ─────────────────────────────────

  const validateStep = (step: number): string | null => {
    if (step === 0) {
      if (!taskName.trim()) return 'Task name (EN) is required.'
      return null
    }
    if (step === 1) {
      if (steps.length === 0) return 'At least one step is required.'
      for (let si = 0; si < steps.length; si++) {
        if (!steps[si].description.trim()) return `Step ${si + 1}: description is required.`
        for (let hi = 0; hi < steps[si].hazards.length; hi++) {
          if (!steps[si].hazards[hi].description.trim())
            return `Step ${si + 1} › Hazard ${hi + 1}: description is required.`
        }
      }
      return null
    }
    if (step === 2) {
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

  // ── Wizard submit (wraps handleSubmit for use in JSAWizard) ────────────

  const handleWizardSubmit = async () => {
    // Full validation before final submit
    const ve = validate()
    if (ve) {
      setError(ve)
      throw new Error(ve)
    }
    await handleSubmit()
  }

  // ── Shared styles ───────────────────────────────────────────────────────

  const cardSx = { border: '1px solid', borderColor: 'divider', borderRadius: 2 }
  const hdr = (bg: string) => ({
    px: 2,
    py: 1.25,
    bgcolor: bg,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
  })

  // ── Render helpers (used in both flat and wizard mode) ─────────────────

  const renderGeneralInfo = () => (
    <Paper sx={cardSx} elevation={0}>
      <Box sx={hdr('primary.lighter')}>
        <Typography variant='subtitle1' fontWeight={700} color='primary.dark'>
          <i className='ri-information-line' style={{ marginRight: 8 }} />
          General Information
        </Typography>
      </Box>
      <Box sx={{ p: 2.5, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
        <TextField
          label='Task Name (EN)'
          size='small'
          required
          value={taskName}
          onChange={e => setTaskName(e.target.value)}
          error={!taskName.trim() && !!error}
        />
        <TextField
          label='Task Name (AR)'
          size='small'
          value={taskNameAr}
          onChange={e => setTaskNameAr(e.target.value)}
          inputProps={{ dir: 'rtl' }}
        />

        <Autocomplete
          options={departments}
          loading={loadingLookups}
          getOptionLabel={d => d.name ?? ''}
          isOptionEqualToValue={(o, v) => o.id === v.id}
          value={selectedDept}
          onChange={(_, v) => setSelectedDept(v)}
          renderOption={(props, d) => {
            const { key, ...r } = props
            return (
              <Box key={key} component='li' {...r}>
                <Typography variant='body2'>{d.name}</Typography>
              </Box>
            )
          }}
          renderInput={p => <TextField {...p} label='Department' size='small' placeholder='Search department…' />}
        />

        <Autocomplete
          options={sites}
          loading={loadingLookups}
          getOptionLabel={s => s.name ?? ''}
          isOptionEqualToValue={(o, v) => o.id === v.id}
          value={selectedSite}
          onChange={(_, v) => setSelectedSite(v)}
          renderOption={(props, s) => {
            const { key, ...r } = props
            return (
              <Box key={key} component='li' {...r}>
                <Typography variant='body2'>{s.name}</Typography>
                {s.nameAr && (
                  <Typography variant='caption' color='text.secondary' display='block'>
                    {s.nameAr}
                  </Typography>
                )}
                {s.location && (
                  <Typography variant='caption' color='text.disabled' display='block'>
                    {s.location}
                  </Typography>
                )}
              </Box>
            )
          }}
          renderInput={p => <TextField {...p} label='Location' size='small' placeholder='Search location…' />}
        />

        <TextField
          label='Expiry Date'
          size='small'
          type='date'
          value={expiryDate}
          onChange={e => setExpiryDate(e.target.value)}
          InputLabelProps={{ shrink: true }}
        />
      </Box>
    </Paper>
  )

  const renderStepsAndHazards = () => (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
        <Typography variant='subtitle1' fontWeight={700}>
          Steps <Chip label={steps.length} size='small' color='primary' variant='outlined' sx={{ ml: 1 }} />
        </Typography>
        <Button size='small' variant='contained' startIcon={<i className='ri-add-line' />} onClick={addStep}>
          Add Step
        </Button>
      </Box>

      {steps.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 4, border: '2px dashed', borderColor: 'divider', borderRadius: 2 }}>
          <Typography variant='body2' color='text.disabled'>
            No steps yet. Click "Add Step" to begin.
          </Typography>
        </Box>
      )}

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {steps.map((step, si) => (
          <Paper key={step._key} sx={cardSx} elevation={0}>
            <Box sx={hdr('grey.100')}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box
                  sx={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    bgcolor: 'primary.main',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    flexShrink: 0
                  }}
                >
                  {si + 1}
                </Box>
                <Typography variant='body2' fontWeight={600}>
                  {step.description || <span style={{ opacity: 0.4 }}>Step {si + 1}</span>}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 0.5 }}>
                <Tooltip title={step.expanded ? 'Collapse' : 'Expand'}>
                  <IconButton size='small' onClick={() => updateStep(step._key, { expanded: !step.expanded })}>
                    <i
                      className={step.expanded ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'}
                      style={{ fontSize: 18 }}
                    />
                  </IconButton>
                </Tooltip>
                <Tooltip title='Remove step'>
                  <IconButton size='small' color='error' onClick={() => removeStep(step._key)}>
                    <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>

            <Collapse in={step.expanded}>
              <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2.5 }}>
                  <TextField
                    label='Description (EN)'
                    size='small'
                    required
                    multiline
                    minRows={2}
                    value={step.description}
                    onChange={e => updateStep(step._key, { description: e.target.value })}
                  />
                  <TextField
                    label='Description (AR)'
                    size='small'
                    multiline
                    minRows={2}
                    value={step.descriptionAr}
                    onChange={e => updateStep(step._key, { descriptionAr: e.target.value })}
                    inputProps={{ dir: 'rtl' }}
                  />
                </Box>

                {/* ── Hazards section ── */}
                <Box>
                  {/* Section label */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                    <i className='ri-alert-line' style={{ fontSize: 15, color: 'var(--mui-palette-error-main)' }} />
                    <Typography
                      variant='body2'
                      fontWeight={700}
                      color='error.main'
                      sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.75rem' }}
                    >
                      Hazards
                    </Typography>
                    <Chip
                      label={step.hazards.length}
                      size='small'
                      color='error'
                      variant='tonal'
                      sx={{ height: 20, fontSize: '0.65rem', fontWeight: 700 }}
                    />
                  </Box>

                  {/* Empty state */}
                  {step.hazards.length === 0 && (
                    <Box
                      sx={{
                        py: 3,
                        textAlign: 'center',
                        border: '1px dashed',
                        borderColor: 'error.light',
                        borderRadius: 1.5,
                        bgcolor: 'error.lighter',
                        mb: 1.5
                      }}
                    >
                      <i className='ri-alert-line' style={{ fontSize: 24, opacity: 0.35 }} />
                      <Typography variant='body2' color='error.main' fontWeight={500} sx={{ mt: 0.5 }}>
                        No hazards added yet
                      </Typography>
                      <Typography variant='caption' color='text.disabled'>
                        Add at least one hazard for this step
                      </Typography>
                    </Box>
                  )}

                  {/* Hazard cards */}
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    {step.hazards.map((hazard, hi) => (
                      <Paper
                        key={hazard._key}
                        elevation={0}
                        sx={{
                          border: '1px solid',
                          borderColor: 'error.light',
                          borderLeft: '3px solid',
                          borderLeftColor: 'error.main',
                          borderRadius: 1.5
                        }}
                      >
                        {/* Hazard card header */}
                        <Box
                          sx={{
                            px: 2,
                            py: 1.25,
                            bgcolor: 'error.lighter',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 1
                          }}
                        >
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                            <Box
                              sx={{
                                width: 22,
                                height: 22,
                                borderRadius: '50%',
                                bgcolor: 'error.main',
                                color: '#fff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '0.65rem',
                                fontWeight: 700,
                                flexShrink: 0
                              }}
                            >
                              {hi + 1}
                            </Box>
                            <Typography variant='body2' fontWeight={700} color='error.dark' noWrap>
                              {hazard.hazardType || `Hazard ${hi + 1}`}
                            </Typography>
                            {hazard.riskRegisterId ? (
                              <Chip
                                label='Linked to Risk'
                                size='small'
                                color='success'
                                variant='tonal'
                                sx={{ fontSize: '0.65rem', height: 18, flexShrink: 0 }}
                              />
                            ) : (
                              <Chip
                                label='Not linked'
                                size='small'
                                variant='outlined'
                                sx={{ fontSize: '0.65rem', height: 18, flexShrink: 0 }}
                              />
                            )}
                          </Box>

                          {/* Hazard actions — always visible */}
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
                            <Tooltip title={hazard.expanded ? 'Collapse hazard' : 'Expand hazard'}>
                              <IconButton
                                size='small'
                                onClick={() =>
                                  updateHazardInner(step._key, hazard._key, { expanded: !hazard.expanded })
                                }
                                sx={{ color: 'error.main' }}
                              >
                                <i
                                  className={hazard.expanded ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'}
                                  style={{ fontSize: 18 }}
                                />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title='Remove this hazard'>
                              <IconButton
                                size='small'
                                color='error'
                                onClick={() => removeHazard(step._key, hazard._key)}
                                sx={{
                                  bgcolor: 'error.lighter',
                                  border: '1px solid',
                                  borderColor: 'error.light',
                                  '&:hover': { bgcolor: 'error.main', color: '#fff' }
                                }}
                              >
                                <i className='ri-delete-bin-line' style={{ fontSize: 15 }} />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </Box>

                        <Collapse in={hazard.expanded}>
                          <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                            <Autocomplete
                              options={hazardsList}
                              loading={loadingLookups}
                              getOptionLabel={h =>
                                h.hazardNumber
                                  ? `${h.hazardNumber} — ${h.hazardType || h.description}`
                                  : h.hazardType || h.description || h.id
                              }
                              isOptionEqualToValue={(o, v) => o.id === v.id}
                              value={hazardsList.find(h => h.id === hazard.hazardId) ?? null}
                              onChange={(_, v) => onHazardSelect(step._key, hazard._key, v)}
                              renderOption={(props, h) => {
                                const { key, ...r } = props
                                return (
                                  <Box key={key} component='li' {...r}>
                                    <Box>
                                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        {h.hazardNumber && (
                                          <Chip
                                            label={h.hazardNumber}
                                            size='small'
                                            variant='outlined'
                                            sx={{ fontSize: '0.65rem', height: 18 }}
                                          />
                                        )}
                                        <Typography variant='body2' color='error.main' fontWeight={500}>
                                          {h.hazardType || '—'}
                                        </Typography>
                                        {h.statusName && (
                                          <Chip
                                            label={h.statusName}
                                            size='small'
                                            variant='outlined'
                                            sx={{ fontSize: '0.65rem', height: 18 }}
                                          />
                                        )}
                                      </Box>
                                      <Typography variant='caption' color='text.secondary'>
                                        {h.description}
                                      </Typography>
                                      {h.riskRegisterId && (
                                        <Typography variant='caption' color='success.main' display='block'>
                                          <i className='ri-links-line' style={{ marginRight: 2 }} />
                                          Linked to risk
                                        </Typography>
                                      )}
                                    </Box>
                                  </Box>
                                )
                              }}
                              renderInput={p => (
                                <TextField
                                  {...p}
                                  label='Select Hazard from Registry'
                                  size='small'
                                  placeholder='Search by type, description…'
                                  helperText='Selecting a hazard auto-fills fields below. You can still edit them.'
                                />
                              )}
                            />

                            <RiskPreviewPanel
                              risk={hazard.linkedRisk}
                              loading={hazard.riskLoading}
                              error={hazard.riskError}
                            />

                            {hazard.linkedRisk && (hazard.linkedRisk.controlMeasures?.length ?? 0) > 0 && (
                              <Button
                                size='small'
                                variant='outlined'
                                color='info'
                                startIcon={<i className='ri-magic-line' />}
                                onClick={() => suggestControlsFromRisk(step._key, hazard._key, hazard.linkedRisk!)}
                                sx={{ alignSelf: 'flex-start', fontSize: '0.75rem' }}
                              >
                                Suggest controls from linked risk ({hazard.linkedRisk.controlMeasures.length})
                              </Button>
                            )}

                            {!hazard.riskRegisterId && hazard.hazardId && (
                              <Box>
                                {linkingHazardKey === `${step._key}::${hazard._key}` ? (
                                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                    <Autocomplete
                                      options={risksList}
                                      loading={risksLoading}
                                      getOptionLabel={r => `${r.riskNumber} — ${r.title}`}
                                      isOptionEqualToValue={(o, v) => o.id === v.id}
                                      onChange={(_, v) => {
                                        if (v && hazard.hazardId)
                                          handleManualRiskLink(step._key, hazard._key, hazard.hazardId, v)
                                      }}
                                      renderInput={p => (
                                        <TextField
                                          {...p}
                                          label='Link to Risk Register'
                                          size='small'
                                          placeholder='Search risk…'
                                        />
                                      )}
                                    />
                                    <Button size='small' variant='text' onClick={() => setLinkingHazardKey(null)}>
                                      Cancel
                                    </Button>
                                  </Box>
                                ) : (
                                  <Button
                                    size='small'
                                    variant='outlined'
                                    color='warning'
                                    startIcon={<i className='ri-link' />}
                                    onClick={() => openRiskLinker(step._key, hazard._key)}
                                    sx={{ fontSize: '0.75rem' }}
                                  >
                                    Link to Risk Register
                                  </Button>
                                )}
                              </Box>
                            )}

                            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2.5 }}>
                              <TextField
                                label='Hazard Type (EN)'
                                size='small'
                                value={hazard.hazardType}
                                onChange={e =>
                                  updateHazardInner(step._key, hazard._key, { hazardType: e.target.value })
                                }
                              />
                              <TextField
                                label='Hazard Type (AR)'
                                size='small'
                                value={hazard.hazardTypeAr}
                                onChange={e =>
                                  updateHazardInner(step._key, hazard._key, { hazardTypeAr: e.target.value })
                                }
                                inputProps={{ dir: 'rtl' }}
                              />
                              <TextField
                                label='Description (EN)'
                                size='small'
                                required
                                multiline
                                minRows={2}
                                value={hazard.description}
                                onChange={e =>
                                  updateHazardInner(step._key, hazard._key, { description: e.target.value })
                                }
                              />
                              <TextField
                                label='Description (AR)'
                                size='small'
                                multiline
                                minRows={2}
                                value={hazard.descriptionAr}
                                onChange={e =>
                                  updateHazardInner(step._key, hazard._key, { descriptionAr: e.target.value })
                                }
                                inputProps={{ dir: 'rtl' }}
                              />
                            </Box>
                          </Box>
                        </Collapse>
                      </Paper>
                    ))}
                  </Box>

                  {/* ── Add Hazard button — always visible at bottom ── */}
                  <Button
                    variant='outlined'
                    color='error'
                    startIcon={<i className='ri-add-line' />}
                    onClick={() => addHazard(step._key)}
                    fullWidth
                    sx={{
                      mt: 1.5,
                      py: 1,
                      borderStyle: 'dashed',
                      fontWeight: 600,
                      '&:hover': { borderStyle: 'solid', bgcolor: 'error.lighter' }
                    }}
                  >
                    Add Hazard
                  </Button>
                </Box>
              </Box>
            </Collapse>
          </Paper>
        ))}
      </Box>
    </Box>
  )

  const renderControls = () => (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {steps.length === 0 && (
        <Box sx={{ py: 5, textAlign: 'center', border: '1px dashed', borderColor: 'divider', borderRadius: 2 }}>
          <i className='ri-arrow-left-line' style={{ fontSize: 28, opacity: 0.3 }} />
          <Typography variant='body2' color='text.disabled' sx={{ mt: 1 }}>
            No steps defined. Go back and add steps first.
          </Typography>
        </Box>
      )}

      {steps.map((step, si) => (
        <Paper key={step._key} sx={cardSx} elevation={0}>
          {/* Step header */}
          <Box sx={hdr('grey.100')}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box
                sx={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  bgcolor: 'primary.main',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.75rem',
                  fontWeight: 700
                }}
              >
                {si + 1}
              </Box>
              <Typography variant='body2' fontWeight={600}>
                {step.description || `Step ${si + 1}`}
              </Typography>
            </Box>
            <Chip
              label={`${step.hazards.length} hazard${step.hazards.length !== 1 ? 's' : ''}`}
              size='small'
              color='error'
              variant='tonal'
            />
          </Box>

          {step.hazards.length === 0 ? (
            <Box sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant='body2' color='text.disabled'>
                No hazards in this step.
              </Typography>
            </Box>
          ) : (
            <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              {step.hazards.map((hazard, hi) => (
                <Box
                  key={hazard._key}
                  sx={{
                    pl: 2,
                    borderLeft: '3px solid',
                    borderLeftColor: 'error.main'
                  }}
                >
                  {/* Hazard label row */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                    <Box
                      sx={{
                        width: 20,
                        height: 20,
                        borderRadius: '50%',
                        bgcolor: 'error.main',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.6rem',
                        fontWeight: 700,
                        flexShrink: 0
                      }}
                    >
                      {hi + 1}
                    </Box>
                    <Typography variant='body2' fontWeight={700} color='error.dark'>
                      {hazard.hazardType || `Hazard ${hi + 1}`}
                    </Typography>
                    {hazard.description && (
                      <Typography variant='caption' color='text.secondary' noWrap sx={{ flex: 1 }}>
                        — {hazard.description}
                      </Typography>
                    )}
                  </Box>

                  {/* Controls area */}
                  <Box
                    sx={{
                      pl: 1.5,
                      borderLeft: '2px solid',
                      borderLeftColor: 'success.light'
                    }}
                  >
                    {/* Controls label */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <i
                        className='ri-shield-check-line'
                        style={{ fontSize: 13, color: 'var(--mui-palette-success-main)' }}
                      />
                      <Typography
                        variant='caption'
                        fontWeight={700}
                        color='success.dark'
                        sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.72rem' }}
                      >
                        Controls
                      </Typography>
                      <Chip
                        label={hazard.controls.length}
                        size='small'
                        color='success'
                        variant='tonal'
                        sx={{ height: 18, fontSize: '0.62rem', fontWeight: 700 }}
                      />
                    </Box>

                    {/* Empty controls state */}
                    {hazard.controls.length === 0 && (
                      <Box
                        sx={{
                          py: 2,
                          textAlign: 'center',
                          border: '1px dashed',
                          borderColor: 'success.light',
                          borderRadius: 1,
                          bgcolor: 'success.lighter',
                          mb: 1.5
                        }}
                      >
                        <i className='ri-shield-line' style={{ fontSize: 20, opacity: 0.4 }} />
                        <Typography variant='caption' color='success.dark' display='block' sx={{ mt: 0.5 }}>
                          No controls defined
                        </Typography>
                      </Box>
                    )}

                    {/* Control rows — compact table-like layout */}
                    {hazard.controls.length > 0 && (
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 1.5 }}>
                        {hazard.controls.map((ctrl, ci) => (
                          <Paper
                            key={ctrl._key}
                            elevation={0}
                            sx={{
                              border: '1px solid',
                              borderColor: 'success.light',
                              borderRadius: 1.5,
                              p: 2,
                              bgcolor: 'background.paper'
                            }}
                          >
                            {/* Control row header: number + type + delete */}
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                              <Typography variant='caption' color='success.dark' fontWeight={700} sx={{ minWidth: 60 }}>
                                Control {ci + 1}
                              </Typography>
                              <FormControl size='small' sx={{ minWidth: 180 }}>
                                <InputLabel>Type</InputLabel>
                                <Select
                                  label='Type'
                                  value={ctrl.controlType}
                                  onChange={e =>
                                    updateControl(step._key, hazard._key, ctrl._key, {
                                      controlType: Number(e.target.value)
                                    })
                                  }
                                >
                                  {CONTROL_TYPE_OPTIONS.map(o => (
                                    <MenuItem key={o.value} value={o.value}>
                                      {o.label}
                                    </MenuItem>
                                  ))}
                                </Select>
                              </FormControl>
                              <Box sx={{ flex: 1 }} />
                              {/* Delete control — prominent */}
                              <Tooltip title='Remove this control'>
                                <IconButton
                                  size='small'
                                  color='error'
                                  onClick={() => removeControl(step._key, hazard._key, ctrl._key)}
                                  sx={{
                                    border: '1px solid',
                                    borderColor: 'error.light',
                                    bgcolor: 'error.lighter',
                                    '&:hover': { bgcolor: 'error.main', color: '#fff', borderColor: 'error.main' }
                                  }}
                                >
                                  <i className='ri-delete-bin-line' style={{ fontSize: 15 }} />
                                </IconButton>
                              </Tooltip>
                            </Box>

                            {/* Control fields */}
                            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2.5 }}>
                              <TextField
                                label='Description (EN)'
                                size='small'
                                required
                                multiline
                                minRows={2}
                                value={ctrl.description}
                                onChange={e =>
                                  updateControl(step._key, hazard._key, ctrl._key, { description: e.target.value })
                                }
                              />
                              <TextField
                                label='Description (AR)'
                                size='small'
                                multiline
                                minRows={2}
                                value={ctrl.descriptionAr}
                                onChange={e =>
                                  updateControl(step._key, hazard._key, ctrl._key, { descriptionAr: e.target.value })
                                }
                                inputProps={{ dir: 'rtl' }}
                              />
                            </Box>

                            {/* PPE tags */}
                            <Box sx={{ mt: 2 }}>
                              <TextField
                                label='Required PPE — press Enter to add'
                                size='small'
                                fullWidth
                                value={ctrl.ppeInput}
                                onChange={e =>
                                  updateControl(step._key, hazard._key, ctrl._key, { ppeInput: e.target.value })
                                }
                                onKeyDown={e => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault()
                                    addPPETag(step._key, hazard._key, ctrl._key, ctrl.ppeInput)
                                  }
                                }}
                                InputProps={{
                                  startAdornment: (
                                    <i
                                      className='ri-hard-hat-line'
                                      style={{ marginRight: 6, fontSize: 14, opacity: 0.5 }}
                                    />
                                  )
                                }}
                              />
                              {ctrl.requiredPPE.length > 0 && (
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.75 }}>
                                  {ctrl.requiredPPE.map(tag => (
                                    <Chip
                                      key={tag}
                                      label={tag}
                                      size='small'
                                      variant='tonal'
                                      onDelete={() => removePPETag(step._key, hazard._key, ctrl._key, tag)}
                                      sx={{ fontSize: '0.7rem' }}
                                    />
                                  ))}
                                </Box>
                              )}
                            </Box>
                          </Paper>
                        ))}
                      </Box>
                    )}

                    {/* ── Add Control button — always visible ── */}
                    <Button
                      variant='outlined'
                      color='success'
                      size='small'
                      startIcon={<i className='ri-add-line' />}
                      onClick={() => addControl(step._key, hazard._key)}
                      fullWidth
                      sx={{
                        py: 0.875,
                        borderStyle: 'dashed',
                        fontWeight: 600,
                        '&:hover': { borderStyle: 'solid', bgcolor: 'success.lighter' }
                      }}
                    >
                      Add Control
                    </Button>
                  </Box>
                </Box>
              ))}
            </Box>
          )}
        </Paper>
      ))}
    </Box>
  )

  const renderReview = () => (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Paper elevation={0} sx={cardSx}>
        <Box sx={hdr('primary.lighter')}>
          <Typography variant='subtitle2' fontWeight={700} color='primary.dark'>
            <i className='ri-information-line' style={{ marginRight: 8 }} />
            General Information
          </Typography>
        </Box>
        <Box sx={{ p: 2.5, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
          {[
            { label: 'Task Name (EN)', value: taskName || '—' },
            { label: 'Task Name (AR)', value: taskNameAr || '—' },
            { label: 'Department', value: selectedDept?.name || '—' },
            { label: 'Location', value: selectedSite?.name || '—' },
            { label: 'Expiry Date', value: expiryDate || 'No expiry' }
          ].map(item => (
            <Box key={item.label}>
              <Typography variant='caption' color='text.secondary' display='block'>
                {item.label}
              </Typography>
              <Typography variant='body2' fontWeight={600}>
                {item.value}
              </Typography>
            </Box>
          ))}
        </Box>
      </Paper>

      {steps.map((step, si) => (
        <Paper key={step._key} elevation={0} sx={cardSx}>
          <Box sx={hdr('grey.100')}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box
                sx={{
                  width: 26,
                  height: 26,
                  borderRadius: '50%',
                  bgcolor: 'primary.main',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.72rem',
                  fontWeight: 700
                }}
              >
                {si + 1}
              </Box>
              <Typography variant='body2' fontWeight={600}>
                {step.description}
              </Typography>
            </Box>
            <Chip
              label={`${step.hazards.length} hazards / ${step.hazards.reduce((a, h) => a + h.controls.length, 0)} controls`}
              size='small'
              variant='outlined'
            />
          </Box>
          {step.hazards.length > 0 && (
            <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {step.hazards.map((hazard, hi) => (
                <Box key={hazard._key} sx={{ pl: 1.5, borderLeft: '3px solid', borderLeftColor: 'error.light' }}>
                  <Typography variant='caption' fontWeight={700} color='error.dark'>
                    Hazard {hi + 1}: {hazard.description || hazard.hazardType || '—'}
                  </Typography>
                  {hazard.controls.map((ctrl, ci) => (
                    <Box
                      key={ctrl._key}
                      sx={{ mt: 0.5, pl: 1.5, borderLeft: '2px solid', borderLeftColor: 'success.light' }}
                    >
                      <Typography variant='caption' color='success.dark' fontWeight={600}>
                        Control {ci + 1} ({CONTROL_TYPE_OPTIONS.find(o => o.value === ctrl.controlType)?.label}):
                      </Typography>
                      <Typography variant='caption' color='text.secondary'>
                        {' '}
                        {ctrl.description}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              ))}
            </Box>
          )}
        </Paper>
      ))}
    </Box>
  )

  // ── Wizard mode ─────────────────────────────────────────────────────────

  if (useWizard) {
    const stepRenderers = [renderGeneralInfo, renderStepsAndHazards, renderControls, renderReview]

    return (
      <>
        <JSAWizard
          renderStep={step => stepRenderers[step]?.() ?? null}
          onSubmit={handleWizardSubmit}
          onCancel={onCancel}
          validateStep={validateStep}
          saving={saving}
          isEdit={!!editJSA}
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

      {/* ── General Information ── */}
      <Paper sx={cardSx} elevation={0}>
        <Box sx={hdr('primary.lighter')}>
          <Typography variant='subtitle1' fontWeight={700} color='primary.dark'>
            <i className='ri-information-line' style={{ marginRight: 8 }} />
            General Information
          </Typography>
        </Box>
        <Box sx={{ p: 2.5, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2.5 }}>
          <TextField
            label='Task Name (EN)'
            size='small'
            required
            value={taskName}
            onChange={e => setTaskName(e.target.value)}
            error={!taskName.trim() && !!error}
          />
          <TextField
            label='Task Name (AR)'
            size='small'
            value={taskNameAr}
            onChange={e => setTaskNameAr(e.target.value)}
            inputProps={{ dir: 'rtl' }}
          />

          <Autocomplete
            options={departments}
            loading={loadingLookups}
            getOptionLabel={d => d.name ?? ''}
            isOptionEqualToValue={(o, v) => o.id === v.id}
            value={selectedDept}
            onChange={(_, v) => setSelectedDept(v)}
            renderOption={(props, d) => {
              const { key, ...r } = props
              return (
                <Box key={key} component='li' {...r}>
                  <Typography variant='body2'>{d.name}</Typography>
                </Box>
              )
            }}
            renderInput={p => <TextField {...p} label='Department' size='small' placeholder='Search department…' />}
          />

          <Autocomplete
            options={sites}
            loading={loadingLookups}
            getOptionLabel={s => s.name ?? ''}
            isOptionEqualToValue={(o, v) => o.id === v.id}
            value={selectedSite}
            onChange={(_, v) => setSelectedSite(v)}
            renderOption={(props, s) => {
              const { key, ...r } = props
              return (
                <Box key={key} component='li' {...r}>
                  <Typography variant='body2'>{s.name}</Typography>
                  {s.nameAr && (
                    <Typography variant='caption' color='text.secondary' display='block'>
                      {s.nameAr}
                    </Typography>
                  )}
                  {s.location && (
                    <Typography variant='caption' color='text.disabled' display='block'>
                      {s.location}
                    </Typography>
                  )}
                </Box>
              )
            }}
            renderInput={p => <TextField {...p} label='Location' size='small' placeholder='Search location…' />}
          />

          <TextField
            label='Expiry Date'
            size='small'
            type='date'
            value={expiryDate}
            onChange={e => setExpiryDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
        </Box>
      </Paper>

      {/* ── Steps ── */}
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
          <Typography variant='subtitle1' fontWeight={700}>
            Steps <Chip label={steps.length} size='small' color='primary' variant='outlined' sx={{ ml: 1 }} />
          </Typography>
          <Button size='small' variant='contained' startIcon={<i className='ri-add-line' />} onClick={addStep}>
            Add Step
          </Button>
        </Box>

        {steps.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 4, border: '2px dashed', borderColor: 'divider', borderRadius: 2 }}>
            <Typography variant='body2' color='text.disabled'>
              No steps yet. Click "Add Step" to begin.
            </Typography>
          </Box>
        )}

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {steps.map((step, si) => (
            <Paper key={step._key} sx={cardSx} elevation={0}>
              {/* Step header */}
              <Box sx={hdr('grey.100')}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box
                    sx={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      bgcolor: 'primary.main',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      flexShrink: 0
                    }}
                  >
                    {si + 1}
                  </Box>
                  <Typography variant='body2' fontWeight={600}>
                    {step.description || <span style={{ opacity: 0.4 }}>Step {si + 1}</span>}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                  <Tooltip title={step.expanded ? 'Collapse' : 'Expand'}>
                    <IconButton size='small' onClick={() => updateStep(step._key, { expanded: !step.expanded })}>
                      <i
                        className={step.expanded ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'}
                        style={{ fontSize: 18 }}
                      />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title='Remove step'>
                    <IconButton size='small' color='error' onClick={() => removeStep(step._key)}>
                      <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>

              <Collapse in={step.expanded}>
                <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                  {/* Step fields */}
                  <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2.5 }}>
                    <TextField
                      label='Description (EN)'
                      size='small'
                      required
                      multiline
                      minRows={2}
                      value={step.description}
                      onChange={e => updateStep(step._key, { description: e.target.value })}
                    />
                    <TextField
                      label='Description (AR)'
                      size='small'
                      multiline
                      minRows={2}
                      value={step.descriptionAr}
                      onChange={e => updateStep(step._key, { descriptionAr: e.target.value })}
                      inputProps={{ dir: 'rtl' }}
                    />
                  </Box>

                  {/* ── Hazards ── */}
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                      <Typography
                        variant='caption'
                        fontWeight={700}
                        color='error.main'
                        sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}
                      >
                        <i className='ri-alert-line' style={{ marginRight: 4 }} />
                        Hazards
                        <Chip
                          label={step.hazards.length}
                          size='small'
                          color='error'
                          variant='outlined'
                          sx={{ ml: 1, height: 18, fontSize: '0.65rem' }}
                        />
                      </Typography>
                      <Button
                        size='small'
                        color='error'
                        variant='outlined'
                        startIcon={<i className='ri-add-line' />}
                        onClick={() => addHazard(step._key)}
                        sx={{ py: 0.25, fontSize: '0.75rem' }}
                      >
                        Add Hazard
                      </Button>
                    </Box>

                    {step.hazards.length === 0 && (
                      <Box sx={{ py: 1.5, px: 2, bgcolor: 'error.lighter', borderRadius: 1 }}>
                        <Typography variant='caption' color='error.main'>
                          No hazards defined for this step.
                        </Typography>
                      </Box>
                    )}

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                      {step.hazards.map((hazard, hi) => (
                        <Paper
                          key={hazard._key}
                          elevation={0}
                          sx={{
                            border: '1px solid',
                            borderColor: 'error.light',
                            borderRadius: 1.5
                          }}
                        >
                          {/* Hazard header */}
                          <Box
                            sx={{
                              px: 2,
                              py: 1,
                              bgcolor: 'error.lighter',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between'
                            }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography variant='caption' fontWeight={700} color='error.dark'>
                                Hazard {hi + 1}
                                {hazard.hazardType ? ` — ${hazard.hazardType}` : ''}
                              </Typography>
                              {/* Linked indicator */}
                              {hazard.riskRegisterId ? (
                                <Chip
                                  label='🟢 Linked to Risk'
                                  size='small'
                                  color='success'
                                  variant='outlined'
                                  sx={{ fontSize: '0.65rem', height: 18 }}
                                />
                              ) : (
                                <Chip
                                  label='⚪ Not linked'
                                  size='small'
                                  variant='outlined'
                                  sx={{ fontSize: '0.65rem', height: 18 }}
                                />
                              )}
                            </Box>
                            <Box sx={{ display: 'flex', gap: 0.5 }}>
                              <Tooltip title={hazard.expanded ? 'Collapse' : 'Expand'}>
                                <IconButton
                                  size='small'
                                  onClick={() =>
                                    updateHazardInner(step._key, hazard._key, { expanded: !hazard.expanded })
                                  }
                                >
                                  <i
                                    className={hazard.expanded ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'}
                                    style={{ fontSize: 16 }}
                                  />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title='Remove hazard'>
                                <IconButton
                                  size='small'
                                  color='error'
                                  onClick={() => removeHazard(step._key, hazard._key)}
                                >
                                  <i className='ri-delete-bin-line' style={{ fontSize: 14 }} />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          </Box>

                          <Collapse in={hazard.expanded}>
                            <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                              {/* Hazard selector from registry */}
                              <Autocomplete
                                options={hazardsList}
                                loading={loadingLookups}
                                getOptionLabel={h =>
                                  h.hazardNumber
                                    ? `${h.hazardNumber} — ${h.hazardType || h.description}`
                                    : h.hazardType || h.description || h.id
                                }
                                isOptionEqualToValue={(o, v) => o.id === v.id}
                                value={hazardsList.find(h => h.id === hazard.hazardId) ?? null}
                                onChange={(_, v) => onHazardSelect(step._key, hazard._key, v)}
                                renderOption={(props, h) => {
                                  const { key, ...r } = props
                                  return (
                                    <Box key={key} component='li' {...r}>
                                      <Box>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                          {h.hazardNumber && (
                                            <Chip
                                              label={h.hazardNumber}
                                              size='small'
                                              variant='outlined'
                                              sx={{ fontSize: '0.65rem', height: 18 }}
                                            />
                                          )}
                                          <Typography variant='body2' color='error.main' fontWeight={500}>
                                            {h.hazardType || '—'}
                                          </Typography>
                                          {h.statusName && (
                                            <Chip
                                              label={h.statusName}
                                              size='small'
                                              variant='outlined'
                                              sx={{ fontSize: '0.65rem', height: 18 }}
                                            />
                                          )}
                                        </Box>
                                        <Typography variant='caption' color='text.secondary'>
                                          {h.description}
                                        </Typography>
                                        {h.riskRegisterId && (
                                          <Typography variant='caption' color='success.main' display='block'>
                                            <i className='ri-links-line' style={{ marginRight: 2 }} />
                                            Linked to risk
                                          </Typography>
                                        )}
                                      </Box>
                                    </Box>
                                  )
                                }}
                                renderInput={p => (
                                  <TextField
                                    {...p}
                                    label='Select Hazard from Registry'
                                    size='small'
                                    placeholder='Search by type, description…'
                                    helperText='Selecting a hazard auto-fills fields below. You can still edit them.'
                                  />
                                )}
                              />

                              {/* Risk preview */}
                              <RiskPreviewPanel
                                risk={hazard.linkedRisk}
                                loading={hazard.riskLoading}
                                error={hazard.riskError}
                              />

                              {/* Suggest controls button */}
                              {hazard.linkedRisk && (hazard.linkedRisk.controlMeasures?.length ?? 0) > 0 && (
                                <Button
                                  size='small'
                                  variant='outlined'
                                  color='info'
                                  startIcon={<i className='ri-magic-line' />}
                                  onClick={() => suggestControlsFromRisk(step._key, hazard._key, hazard.linkedRisk!)}
                                  sx={{ alignSelf: 'flex-start', fontSize: '0.75rem' }}
                                >
                                  Suggest controls from linked risk ({hazard.linkedRisk.controlMeasures.length})
                                </Button>
                              )}

                              {/* Manual risk link (when no riskRegisterId) */}
                              {!hazard.riskRegisterId && hazard.hazardId && (
                                <Box>
                                  {linkingHazardKey === `${step._key}::${hazard._key}` ? (
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                      <Autocomplete
                                        options={risksList}
                                        loading={risksLoading}
                                        getOptionLabel={r => `${r.riskNumber} — ${r.title}`}
                                        isOptionEqualToValue={(o, v) => o.id === v.id}
                                        onChange={(_, v) => {
                                          if (v && hazard.hazardId)
                                            handleManualRiskLink(step._key, hazard._key, hazard.hazardId, v)
                                        }}
                                        renderInput={p => (
                                          <TextField
                                            {...p}
                                            label='Link to Risk Register'
                                            size='small'
                                            placeholder='Search risk…'
                                          />
                                        )}
                                      />
                                      <Button size='small' variant='text' onClick={() => setLinkingHazardKey(null)}>
                                        Cancel
                                      </Button>
                                    </Box>
                                  ) : (
                                    <Button
                                      size='small'
                                      variant='outlined'
                                      color='warning'
                                      startIcon={<i className='ri-link' />}
                                      onClick={() => openRiskLinker(step._key, hazard._key)}
                                      sx={{ fontSize: '0.75rem' }}
                                    >
                                      Link to Risk Register
                                    </Button>
                                  )}
                                </Box>
                              )}

                              {/* Hazard fields (editable, pre-filled from registry) */}
                              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2.5 }}>
                                <TextField
                                  label='Hazard Type (EN)'
                                  size='small'
                                  value={hazard.hazardType}
                                  onChange={e =>
                                    updateHazardInner(step._key, hazard._key, { hazardType: e.target.value })
                                  }
                                />
                                <TextField
                                  label='Hazard Type (AR)'
                                  size='small'
                                  value={hazard.hazardTypeAr}
                                  onChange={e =>
                                    updateHazardInner(step._key, hazard._key, { hazardTypeAr: e.target.value })
                                  }
                                  inputProps={{ dir: 'rtl' }}
                                />
                                <TextField
                                  label='Description (EN)'
                                  size='small'
                                  required
                                  multiline
                                  minRows={2}
                                  value={hazard.description}
                                  onChange={e =>
                                    updateHazardInner(step._key, hazard._key, { description: e.target.value })
                                  }
                                />
                                <TextField
                                  label='Description (AR)'
                                  size='small'
                                  multiline
                                  minRows={2}
                                  value={hazard.descriptionAr}
                                  onChange={e =>
                                    updateHazardInner(step._key, hazard._key, { descriptionAr: e.target.value })
                                  }
                                  inputProps={{ dir: 'rtl' }}
                                />
                              </Box>

                              {/* ── Controls ── */}
                              <Box>
                                <Box
                                  sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}
                                >
                                  <Typography
                                    variant='caption'
                                    fontWeight={700}
                                    color='success.dark'
                                    sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}
                                  >
                                    <i className='ri-shield-check-line' style={{ marginRight: 4 }} />
                                    Controls
                                    <Chip
                                      label={hazard.controls.length}
                                      size='small'
                                      color='success'
                                      variant='outlined'
                                      sx={{ ml: 1, height: 18, fontSize: '0.65rem' }}
                                    />
                                  </Typography>
                                  <Button
                                    size='small'
                                    color='success'
                                    variant='outlined'
                                    startIcon={<i className='ri-add-line' />}
                                    onClick={() => addControl(step._key, hazard._key)}
                                    sx={{ py: 0.25, fontSize: '0.75rem' }}
                                  >
                                    Add Control
                                  </Button>
                                </Box>

                                {hazard.controls.length === 0 && (
                                  <Box sx={{ py: 1, px: 2, bgcolor: 'success.lighter', borderRadius: 1 }}>
                                    <Typography variant='caption' color='success.dark'>
                                      No controls defined.
                                    </Typography>
                                  </Box>
                                )}

                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                  {hazard.controls.map((ctrl, ci) => (
                                    <Paper
                                      key={ctrl._key}
                                      elevation={0}
                                      sx={{
                                        border: '1px solid',
                                        borderColor: 'success.light',
                                        borderRadius: 1.5,
                                        p: 2
                                      }}
                                    >
                                      <Box
                                        sx={{
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'space-between',
                                          mb: 2
                                        }}
                                      >
                                        <Typography variant='caption' fontWeight={700} color='success.dark'>
                                          Control {ci + 1}
                                        </Typography>
                                        <Tooltip title='Remove control'>
                                          <IconButton
                                            size='small'
                                            color='error'
                                            onClick={() => removeControl(step._key, hazard._key, ctrl._key)}
                                            sx={{
                                              border: '1px solid',
                                              borderColor: 'error.light',
                                              bgcolor: 'error.lighter',
                                              '&:hover': {
                                                bgcolor: 'error.main',
                                                color: '#fff',
                                                borderColor: 'error.main'
                                              }
                                            }}
                                          >
                                            <i className='ri-delete-bin-line' style={{ fontSize: 14 }} />
                                          </IconButton>
                                        </Tooltip>
                                      </Box>

                                      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2.5 }}>
                                        <FormControl size='small' fullWidth>
                                          <InputLabel>Control Type</InputLabel>
                                          <Select
                                            label='Control Type'
                                            value={ctrl.controlType}
                                            onChange={e =>
                                              updateControl(step._key, hazard._key, ctrl._key, {
                                                controlType: Number(e.target.value)
                                              })
                                            }
                                          >
                                            {CONTROL_TYPE_OPTIONS.map(o => (
                                              <MenuItem key={o.value} value={o.value}>
                                                {o.label}
                                              </MenuItem>
                                            ))}
                                          </Select>
                                        </FormControl>

                                        {/* PPE tags */}
                                        <Box>
                                          <TextField
                                            label='Required PPE (Enter to add)'
                                            size='small'
                                            fullWidth
                                            value={ctrl.ppeInput}
                                            onChange={e =>
                                              updateControl(step._key, hazard._key, ctrl._key, {
                                                ppeInput: e.target.value
                                              })
                                            }
                                            onKeyDown={e => {
                                              if (e.key === 'Enter') {
                                                e.preventDefault()
                                                addPPETag(step._key, hazard._key, ctrl._key, ctrl.ppeInput)
                                              }
                                            }}
                                          />
                                          {ctrl.requiredPPE.length > 0 && (
                                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.75 }}>
                                              {ctrl.requiredPPE.map(tag => (
                                                <Chip
                                                  key={tag}
                                                  label={tag}
                                                  size='small'
                                                  variant='outlined'
                                                  onDelete={() => removePPETag(step._key, hazard._key, ctrl._key, tag)}
                                                  sx={{ fontSize: '0.7rem' }}
                                                />
                                              ))}
                                            </Box>
                                          )}
                                        </Box>

                                        <TextField
                                          label='Description (EN)'
                                          size='small'
                                          required
                                          multiline
                                          minRows={2}
                                          value={ctrl.description}
                                          onChange={e =>
                                            updateControl(step._key, hazard._key, ctrl._key, {
                                              description: e.target.value
                                            })
                                          }
                                        />
                                        <TextField
                                          label='Description (AR)'
                                          size='small'
                                          multiline
                                          minRows={2}
                                          value={ctrl.descriptionAr}
                                          onChange={e =>
                                            updateControl(step._key, hazard._key, ctrl._key, {
                                              descriptionAr: e.target.value
                                            })
                                          }
                                          inputProps={{ dir: 'rtl' }}
                                        />
                                      </Box>
                                    </Paper>
                                  ))}
                                </Box>
                              </Box>
                            </Box>
                          </Collapse>
                        </Paper>
                      ))}
                    </Box>
                  </Box>
                </Box>
              </Collapse>
            </Paper>
          ))}
        </Box>
      </Box>

      {/* ── Actions ── */}
      <Divider />
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
        <Button variant='outlined' onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button
          variant='contained'
          onClick={handleSubmit}
          disabled={saving}
          startIcon={saving ? <CircularProgress size={16} color='inherit' /> : <i className='ri-save-line' />}
        >
          {editJSA ? 'Update JSA' : 'Create JSA'}
        </Button>
      </Box>

      {/* ── Toast ── */}
      <Snackbar open={toast.open} autoHideDuration={4000} onClose={() => setToast(t => ({ ...t, open: false }))}>
        <Alert severity={toast.severity} onClose={() => setToast(t => ({ ...t, open: false }))}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default JSAForm
