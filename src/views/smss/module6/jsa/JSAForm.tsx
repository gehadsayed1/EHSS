'use client'

/**
 * JSAForm — Create / Edit
 *
 * Produces a payload 100% compatible with POST /api/Risk/jsas.
 * Hazards and controls are fully user-entered embedded data.
 * They are NOT fetched from /api/Risk/hazards or /api/Risk/controls.
 */

import { useState, useEffect } from 'react'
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
  Collapse
} from '@mui/material'
import { createJSA, updateJSA } from '@/services/jsaService'
import type { JSAResponse } from '@/services/jsaService'
import { mapDomainToCreatePayload, mapDomainToUpdatePayload } from '@/services/jsaMapper'
import { getDepartments } from '@/services/departmentService'
import { getSites } from '@/services/sitesService'
import type { Site } from '@/services/sitesService'
import { ControlType } from '@/types/risk/enums'

// ---------------------------------------------------------------------------
// Local form state types — fully embedded, no master-data IDs
// ---------------------------------------------------------------------------

interface FormControl {
  _key: string
  id?: string // present only when editing existing record
  controlType: number
  description: string
  descriptionAr: string
  requiredPPE: string[]
  ppeInput: string // transient: current tag input value
}

interface FormHazard {
  _key: string
  id?: string
  hazardType: string
  hazardTypeAr: string
  description: string
  descriptionAr: string
  controls: FormControl[]
  expanded: boolean
}

interface FormStep {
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

const newControl = (): FormControl => ({
  _key: uid(),
  controlType: ControlType.AdministrativeControls,
  description: '',
  descriptionAr: '',
  requiredPPE: [],
  ppeInput: ''
})

const newHazard = (): FormHazard => ({
  _key: uid(),
  hazardType: '',
  hazardTypeAr: '',
  description: '',
  descriptionAr: '',
  controls: [],
  expanded: true
})

const newStep = (stepNumber: number): FormStep => ({
  _key: uid(),
  stepNumber,
  description: '',
  descriptionAr: '',
  hazards: [],
  expanded: true
})

// ---------------------------------------------------------------------------
// ControlType options from enum
// ---------------------------------------------------------------------------

const CONTROL_TYPE_OPTIONS = [
  { value: ControlType.Elimination, label: 'Elimination' },
  { value: ControlType.Substitution, label: 'Substitution' },
  { value: ControlType.EngineeringControls, label: 'Engineering Controls' },
  { value: ControlType.AdministrativeControls, label: 'Administrative Controls' },
  { value: ControlType.PPE, label: 'PPE' }
]

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

type Props = {
  editJSA?: JSAResponse | null
  onSuccess: (jsa: JSAResponse) => void
  onCancel: () => void
}

// ---------------------------------------------------------------------------
// Hydrate edit data into form state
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
// Main component
// ---------------------------------------------------------------------------

const JSAForm = ({ editJSA, onSuccess, onCancel }: Props) => {
  // Header state
  const [taskName, setTaskName] = useState(editJSA?.taskName ?? '')
  const [taskNameAr, setTaskNameAr] = useState(editJSA?.taskNameAr ?? '')
  const [selectedSite, setSelectedSite] = useState<Site | null>(null)
  const [selectedDept, setSelectedDept] = useState<{ id: string; name: string } | null>(null)
  const [expiryDate, setExpiryDate] = useState(editJSA?.expiryDate?.split('T')[0] ?? '')

  // Steps state
  const [steps, setSteps] = useState<FormStep[]>(editJSA ? hydrateSteps(editJSA) : [newStep(1)])

  // Lookup data
  const [departments, setDepartments] = useState<{ id: string; name: string }[]>([])
  const [sites, setSites] = useState<Site[]>([])
  const [loadingLookups, setLoadingLookups] = useState(false)

  // Form state
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  // Fetch departments + sites on mount
  useEffect(() => {
    setLoadingLookups(true)
    Promise.allSettled([getDepartments(), getSites()]).then(([depts, sitesRes]) => {
      if (depts.status === 'fulfilled') setDepartments(depts.value ?? [])
      if (sitesRes.status === 'fulfilled') setSites(sitesRes.value ?? [])
      setLoadingLookups(false)
    })
  }, [])

  // Pre-populate dropdowns once lookups arrive
  useEffect(() => {
    if (!editJSA) return
    if (editJSA.locationId && sites.length > 0) setSelectedSite(sites.find(s => s.id === editJSA.locationId) ?? null)
    if (editJSA.departmentId && departments.length > 0)
      setSelectedDept(departments.find(d => d.id === editJSA.departmentId) ?? null)
  }, [editJSA, sites, departments])

  // -------------------------------------------------------------------------
  // Step helpers
  // -------------------------------------------------------------------------

  const addStep = () => setSteps(prev => [...prev, newStep(prev.length + 1)])

  const removeStep = (key: string) =>
    setSteps(prev => prev.filter(s => s._key !== key).map((s, i) => ({ ...s, stepNumber: i + 1 })))

  const updateStep = (key: string, patch: Partial<FormStep>) =>
    setSteps(prev => prev.map(s => (s._key === key ? { ...s, ...patch } : s)))

  // -------------------------------------------------------------------------
  // Hazard helpers
  // -------------------------------------------------------------------------

  const addHazard = (stepKey: string) =>
    updateStep(stepKey, {
      hazards: [...(steps.find(s => s._key === stepKey)?.hazards ?? []), newHazard()]
    })

  const removeHazard = (stepKey: string, hazardKey: string) =>
    updateStep(stepKey, {
      hazards: steps.find(s => s._key === stepKey)?.hazards.filter(h => h._key !== hazardKey) ?? []
    })

  const updateHazard = (stepKey: string, hazardKey: string, patch: Partial<FormHazard>) =>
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

  // -------------------------------------------------------------------------
  // Control helpers
  // -------------------------------------------------------------------------

  const addControl = (stepKey: string, hazardKey: string) =>
    updateHazard(stepKey, hazardKey, {
      controls: [
        ...(steps.find(s => s._key === stepKey)?.hazards.find(h => h._key === hazardKey)?.controls ?? []),
        newControl()
      ]
    })

  const removeControl = (stepKey: string, hazardKey: string, ctrlKey: string) =>
    updateHazard(stepKey, hazardKey, {
      controls:
        steps
          .find(s => s._key === stepKey)
          ?.hazards.find(h => h._key === hazardKey)
          ?.controls.filter(c => c._key !== ctrlKey) ?? []
    })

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

  // PPE tag helpers
  const addPPETag = (stepKey: string, hazardKey: string, ctrlKey: string, value: string) => {
    const trimmed = value.trim()
    if (!trimmed) return
    const ctrl = steps
      .find(s => s._key === stepKey)
      ?.hazards.find(h => h._key === hazardKey)
      ?.controls.find(c => c._key === ctrlKey)
    if (!ctrl || ctrl.requiredPPE.includes(trimmed)) return
    updateControl(stepKey, hazardKey, ctrlKey, {
      requiredPPE: [...ctrl.requiredPPE, trimmed],
      ppeInput: ''
    })
  }

  const removePPETag = (stepKey: string, hazardKey: string, ctrlKey: string, tag: string) => {
    const ctrl = steps
      .find(s => s._key === stepKey)
      ?.hazards.find(h => h._key === hazardKey)
      ?.controls.find(c => c._key === ctrlKey)
    if (!ctrl) return
    updateControl(stepKey, hazardKey, ctrlKey, {
      requiredPPE: ctrl.requiredPPE.filter(p => p !== tag)
    })
  }

  // -------------------------------------------------------------------------
  // Validation + Submit
  // -------------------------------------------------------------------------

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
        }
      }
    }
    return null
  }

  const handleSubmit = async () => {
    setError(null)
    const validationError = validate()
    if (validationError) {
      setError(validationError)
      return
    }

    // Build domain-like object and run through mapper
    const domainLike = {
      taskName,
      taskNameAr,
      locationId: selectedSite?.id ?? null,
      departmentId: selectedDept?.id ?? null,
      expiryDate: expiryDate || null,
      steps: steps.map((s, si) => ({
        id: s.id,
        stepNumber: si + 1,
        description: s.description,
        descriptionAr: s.descriptionAr,
        hazards: s.hazards.map(h => ({
          id: h.id,
          hazardType: h.hazardType,
          hazardTypeAr: h.hazardTypeAr,
          description: h.description,
          descriptionAr: h.descriptionAr,
          controls: h.controls.map(c => ({
            id: c.id,
            controlType: c.controlType,
            controlTypeName: '',
            description: c.description,
            descriptionAr: c.descriptionAr,
            requiredPPE: c.requiredPPE
          }))
        }))
      }))
    }

    const payload = mapDomainToCreatePayload(domainLike as any)

    setSaving(true)
    try {
      const result = editJSA ? await updateJSA(editJSA.id, { ...payload, id: editJSA.id }) : await createJSA(payload)
      onSuccess(result)
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to save JSA.')
    } finally {
      setSaving(false)
    }
  }

  // -------------------------------------------------------------------------
  // Shared styles
  // -------------------------------------------------------------------------

  const sectionPaper = {
    border: '1px solid',
    borderColor: 'divider',
    borderRadius: 2,
    overflow: 'hidden'
  }

  const sectionHeader = (color: string) => ({
    px: 2,
    py: 1.5,
    bgcolor: color,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
  })

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {error && (
        <Alert severity='error' onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* ── General Information ── */}
      <Paper sx={sectionPaper} elevation={0}>
        <Box sx={sectionHeader('primary.lighter')}>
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

          {/* Department */}
          <Autocomplete
            options={departments}
            loading={loadingLookups}
            getOptionLabel={d => d.name ?? ''}
            isOptionEqualToValue={(o, v) => o.id === v.id}
            value={selectedDept}
            onChange={(_, v) => setSelectedDept(v)}
            renderOption={(props, d) => {
              const { key, ...rest } = props
              return (
                <Box key={key} component='li' {...rest}>
                  <Typography variant='body2'>{d.name}</Typography>
                </Box>
              )
            }}
            renderInput={params => (
              <TextField {...params} label='Department' size='small' placeholder='Search department...' />
            )}
          />

          {/* Location / Site */}
          <Autocomplete
            options={sites}
            loading={loadingLookups}
            getOptionLabel={s => s.name ?? ''}
            isOptionEqualToValue={(o, v) => o.id === v.id}
            value={selectedSite}
            onChange={(_, v) => setSelectedSite(v)}
            renderOption={(props, s) => {
              const { key, ...rest } = props
              return (
                <Box key={key} component='li' {...rest}>
                  <Box>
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
                </Box>
              )
            }}
            renderInput={params => (
              <TextField {...params} label='Location' size='small' placeholder='Search location...' />
            )}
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
            Steps
            <Chip label={steps.length} size='small' color='primary' variant='outlined' sx={{ ml: 1 }} />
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
            <Paper key={step._key} sx={sectionPaper} elevation={0}>
              {/* Step header */}
              <Box sx={sectionHeader('grey.100')}>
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
                  <Typography variant='body2' fontWeight={600} color='text.primary'>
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
                <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {/* Step fields */}
                  <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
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

                  {/* Hazards */}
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
                            borderRadius: 1.5,
                            overflow: 'hidden'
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
                            <Typography variant='caption' fontWeight={700} color='error.dark'>
                              Hazard {hi + 1}
                              {hazard.hazardType ? ` — ${hazard.hazardType}` : ''}
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 0.5 }}>
                              <Tooltip title={hazard.expanded ? 'Collapse' : 'Expand'}>
                                <IconButton
                                  size='small'
                                  onClick={() => updateHazard(step._key, hazard._key, { expanded: !hazard.expanded })}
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
                            <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                              {/* Hazard fields */}
                              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
                                <TextField
                                  label='Hazard Type (EN)'
                                  size='small'
                                  value={hazard.hazardType}
                                  onChange={e => updateHazard(step._key, hazard._key, { hazardType: e.target.value })}
                                />
                                <TextField
                                  label='Hazard Type (AR)'
                                  size='small'
                                  value={hazard.hazardTypeAr}
                                  onChange={e => updateHazard(step._key, hazard._key, { hazardTypeAr: e.target.value })}
                                  inputProps={{ dir: 'rtl' }}
                                />
                                <TextField
                                  label='Description (EN)'
                                  size='small'
                                  required
                                  multiline
                                  minRows={2}
                                  value={hazard.description}
                                  onChange={e => updateHazard(step._key, hazard._key, { description: e.target.value })}
                                />
                                <TextField
                                  label='Description (AR)'
                                  size='small'
                                  multiline
                                  minRows={2}
                                  value={hazard.descriptionAr}
                                  onChange={e =>
                                    updateHazard(step._key, hazard._key, { descriptionAr: e.target.value })
                                  }
                                  inputProps={{ dir: 'rtl' }}
                                />
                              </Box>

                              {/* Controls */}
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
                                      No controls defined for this hazard.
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
                                        p: 1.5
                                      }}
                                    >
                                      <Box
                                        sx={{
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'space-between',
                                          mb: 1.5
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
                                          >
                                            <i className='ri-delete-bin-line' style={{ fontSize: 13 }} />
                                          </IconButton>
                                        </Tooltip>
                                      </Box>

                                      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
                                        {/* Control Type */}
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
                                            {CONTROL_TYPE_OPTIONS.map(opt => (
                                              <MenuItem key={opt.value} value={opt.value}>
                                                {opt.label}
                                              </MenuItem>
                                            ))}
                                          </Select>
                                        </FormControl>

                                        {/* Required PPE tags */}
                                        <Box>
                                          <TextField
                                            label='Required PPE (press Enter to add)'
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
                                                  onDelete={() => removePPETag(step._key, hazard._key, ctrl._key, tag)}
                                                  color='default'
                                                  variant='outlined'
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
    </Box>
  )
}

export default JSAForm
