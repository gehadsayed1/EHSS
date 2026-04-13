'use client'

import { useState, useEffect, useMemo } from 'react'
import {
  Box,
  Grid,
  TextField,
  Button,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Alert,
  Autocomplete,
  Tooltip
} from '@mui/material'
import type { RiskAssessmentData, RiskAssessmentResponse } from '@/services/riskAssessmentService'
import { createRiskAssessment, updateRiskAssessment } from '@/services/riskAssessmentService'
import type { RiskControlResponse } from '@/services/riskControlsService'
import { getRiskControls } from '@/services/riskControlsService'
import { useSession } from 'next-auth/react'
import {
  calcRiskScore,
  calcRiskLevel,
  getRiskLevelLabel,
  getRiskLevelMuiColor,
  suggestDecision,
  LIKELIHOOD_OPTIONS,
  SEVERITY_OPTIONS,
  DECISION_OPTIONS
} from '@/utils/riskCalculation'
import { AcceptanceDecision } from '@/types/risk/enums'
import { getControlTypeName } from '@/constants/controlTypes'

type Props = {
  riskId: string
  editAssessment?: RiskAssessmentResponse | null
  prefillLikelihood?: number
  prefillSeverity?: number
  onSuccess: () => void
  onCancel: () => void
}

const emptyForm = (riskId: string): RiskAssessmentData => ({
  riskRegisterId: riskId,
  assessmentDate: new Date().toISOString().split('T')[0],
  inherentLikelihood: 0,
  inherentSeverity: 0,
  existingControls: '',
  existingControlsAr: '',
  residualLikelihood: 0,
  residualSeverity: 0,
  decision: AcceptanceDecision.Accept,
  notes: '',
  notesAr: ''
})

const buildControlsString = (controls: RiskControlResponse[]) =>
  controls.map(c => `${c.controlNumber ? c.controlNumber + ' - ' : ''}${c.description}`).join('\n')

const buildControlsStringAr = (controls: RiskControlResponse[]) =>
  controls.map(c => `${c.controlNumber ? c.controlNumber + ' - ' : ''}${c.descriptionAr}`).join('\n')

const RiskPreviewChip = ({ likelihood, severity }: { likelihood: number; severity: number }) => {
  const score = calcRiskScore(likelihood, severity)
  const level = calcRiskLevel(score)
  const color = getRiskLevelMuiColor(level)
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Chip label={`Score: ${score}`} size='small' variant='outlined' />
      <Chip label={getRiskLevelLabel(level)} size='small' color={color} />
    </Box>
  )
}

const AssessmentForm = ({ riskId, editAssessment, prefillLikelihood, prefillSeverity, onSuccess, onCancel }: Props) => {
  const isEditMode = !!editAssessment
  const { data: session } = useSession()
  const assessorLabel = useMemo(() => {
    const en = session?.user?.fullName
    const ar = session?.user?.fullNameAr
    if (en && ar) return `${en} / ${ar}`
    return en || ar || ''
  }, [session])

  const [form, setForm] = useState<RiskAssessmentData>(() => ({
    ...emptyForm(riskId),
    ...(prefillLikelihood !== undefined ? { inherentLikelihood: prefillLikelihood } : {}),
    ...(prefillSeverity !== undefined ? { inherentSeverity: prefillSeverity } : {})
  }))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Controls for Autocomplete (create mode only)
  const [controls, setControls] = useState<RiskControlResponse[]>([])
  const [selectedControls, setSelectedControls] = useState<RiskControlResponse[]>([])

  // Fetch available controls (only needed in create mode)
  useEffect(() => {
    if (isEditMode || !riskId) return
    const fetchControls = async () => {
      try {
        const data = await getRiskControls(riskId)
        // Sort by controlType (hierarchy order)
        setControls((data || []).sort((a, b) => a.controlType - b.controlType))
      } catch (e) {
        console.error('Failed to fetch controls for assessment form:', e)
      }
    }
    fetchControls()
  }, [riskId, isEditMode])

  // Sync prefill when props change (matrix click while dialog already open)
  useEffect(() => {
    if (!editAssessment && prefillLikelihood !== undefined && prefillSeverity !== undefined) {
      setForm(prev => ({ ...prev, inherentLikelihood: prefillLikelihood, inherentSeverity: prefillSeverity }))
    }
  }, [prefillLikelihood, prefillSeverity, editAssessment])

  useEffect(() => {
    if (editAssessment) {
      setForm({
        riskRegisterId: riskId,
        hazardId: editAssessment.hazardId,
        assessmentDate: editAssessment.assessmentDate?.split('T')[0] ?? '',
        inherentLikelihood: editAssessment.inherentLikelihood,
        inherentSeverity: editAssessment.inherentSeverity,
        existingControls: editAssessment.existingControls,
        existingControlsAr: editAssessment.existingControlsAr,
        residualLikelihood: editAssessment.residualLikelihood,
        residualSeverity: editAssessment.residualSeverity,
        decision: editAssessment.decision,
        notes: editAssessment.notes,
        notesAr: editAssessment.notesAr
      })
    }
  }, [editAssessment, riskId])

  // Auto-suggest decision when residual values change
  useEffect(() => {
    if (!editAssessment) {
      const level = calcRiskLevel(calcRiskScore(form.residualLikelihood, form.residualSeverity))
      setForm(prev => ({ ...prev, decision: suggestDecision(level) }))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.residualLikelihood, form.residualSeverity])

  const set = (field: keyof RiskAssessmentData) => (e: any) => setForm(prev => ({ ...prev, [field]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const payload = {
        ...form,
        assessmentDate: new Date(form.assessmentDate).toISOString(),
        // In create mode, serialize selected controls to strings
        ...(!isEditMode && {
          existingControls: buildControlsString(selectedControls),
          existingControlsAr: buildControlsStringAr(selectedControls)
        })
      }
      if (editAssessment) {
        await updateRiskAssessment(editAssessment.id, payload)
      } else {
        await createRiskAssessment(payload)
      }
      onSuccess()
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Failed to save assessment')
    } finally {
      setLoading(false)
    }
  }

  const residualLevel = calcRiskLevel(calcRiskScore(form.residualLikelihood, form.residualSeverity))
  const suggestedDecision = suggestDecision(residualLevel)

  return (
    <Box component='form' onSubmit={handleSubmit} sx={{ p: 2 }}>
      {error && (
        <Alert severity='error' sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Assessment Date */}
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            fullWidth
            required
            label='Assessment Date'
            type='date'
            value={form.assessmentDate}
            onChange={set('assessmentDate')}
            InputLabelProps={{ shrink: true }}
          />
        </Grid>

        {/* Assessor (read-only, current user) */}
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label='Assessor / المقيم' value={assessorLabel} InputProps={{ readOnly: true }} />
        </Grid>

        {/* Inherent Risk */}
        <Grid size={{ xs: 12 }}>
          <Typography variant='subtitle2' fontWeight={600} sx={{ mb: 1, color: 'text.secondary' }}>
            Inherent Risk (before controls)
          </Typography>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <FormControl fullWidth required>
            <InputLabel>Inherent Likelihood</InputLabel>
            <Select value={form.inherentLikelihood} onChange={set('inherentLikelihood')} label='Inherent Likelihood'>
              {LIKELIHOOD_OPTIONS.map(o => (
                <MenuItem key={o.value} value={o.value}>
                  {o.englishName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <FormControl fullWidth required>
            <InputLabel>Inherent Severity</InputLabel>
            <Select value={form.inherentSeverity} onChange={set('inherentSeverity')} label='Inherent Severity'>
              {SEVERITY_OPTIONS.map(o => (
                <MenuItem key={o.value} value={o.value}>
                  {o.englishName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid size={{ xs: 12, md: 2 }} sx={{ display: 'flex', alignItems: 'center' }}>
          <RiskPreviewChip likelihood={form.inherentLikelihood} severity={form.inherentSeverity} />
        </Grid>

        {/* Existing Controls */}
        <Grid size={{ xs: 12 }}>
          <Typography variant='subtitle2' fontWeight={600} sx={{ mb: 1, color: 'text.secondary' }}>
            Existing Controls
          </Typography>
        </Grid>

        {isEditMode ? (
          // Edit mode: backend only returns strings — show as read-only
          <>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label='Existing Controls (English)'
                value={form.existingControls}
                InputProps={{ readOnly: true }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label='Existing Controls (Arabic)'
                value={form.existingControlsAr}
                InputProps={{ readOnly: true }}
                inputProps={{ dir: 'rtl' }}
              />
            </Grid>
          </>
        ) : (
          // Create mode: multi-select Autocomplete
          <Grid size={{ xs: 12 }}>
            <Autocomplete
              multiple
              options={controls}
              value={selectedControls}
              onChange={(_e, value) => setSelectedControls(value)}
              disabled={controls.length === 0}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              getOptionLabel={option =>
                `${option.controlNumber ? option.controlNumber + ' - ' : ''}${option.description} / ${option.descriptionAr}`
              }
              groupBy={option => getControlTypeName(option.controlType)}
              renderTags={(value, getTagProps) =>
                value.map((option, index) => {
                  const { key, ...tagProps } = getTagProps({ index })
                  return (
                    <Tooltip key={key ?? option.id} title={`${option.description} / ${option.descriptionAr}`}>
                      <Chip {...tagProps} label={option.controlNumber || option.description} size='small' />
                    </Tooltip>
                  )
                })
              }
              renderInput={params => (
                <TextField
                  {...params}
                  label='Existing Controls'
                  placeholder={controls.length === 0 ? '' : 'Select control methods'}
                  helperText={controls.length === 0 ? 'No controls available for this risk' : undefined}
                />
              )}
            />
          </Grid>
        )}

        {/* Residual Risk */}
        <Grid size={{ xs: 12 }}>
          <Typography variant='subtitle2' fontWeight={600} sx={{ mb: 1, color: 'text.secondary' }}>
            Residual Risk (after controls)
          </Typography>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <FormControl fullWidth required>
            <InputLabel>Residual Likelihood</InputLabel>
            <Select value={form.residualLikelihood} onChange={set('residualLikelihood')} label='Residual Likelihood'>
              {LIKELIHOOD_OPTIONS.map(o => (
                <MenuItem key={o.value} value={o.value}>
                  {o.englishName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <FormControl fullWidth required>
            <InputLabel>Residual Severity</InputLabel>
            <Select value={form.residualSeverity} onChange={set('residualSeverity')} label='Residual Severity'>
              {SEVERITY_OPTIONS.map(o => (
                <MenuItem key={o.value} value={o.value}>
                  {o.englishName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid size={{ xs: 12, md: 2 }} sx={{ display: 'flex', alignItems: 'center' }}>
          <RiskPreviewChip likelihood={form.residualLikelihood} severity={form.residualSeverity} />
        </Grid>

        {/* Decision */}
        <Grid size={{ xs: 12, md: 6 }}>
          <FormControl fullWidth required>
            <InputLabel>Decision</InputLabel>
            <Select value={form.decision} onChange={set('decision')} label='Decision'>
              {DECISION_OPTIONS.map(o => (
                <MenuItem key={o.value} value={o.value}>
                  {o.englishName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          {form.decision !== suggestedDecision && (
            <Typography variant='caption' color='text.secondary' sx={{ mt: 0.5, display: 'block' }}>
              Suggested: <strong>{AcceptanceDecision.getEnglishName(suggestedDecision)}</strong> based on residual risk
            </Typography>
          )}
        </Grid>

        {/* Notes */}
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth multiline rows={3} label='Notes (English)' value={form.notes} onChange={set('notes')} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            fullWidth
            multiline
            rows={3}
            label='Notes (Arabic)'
            value={form.notesAr}
            onChange={set('notesAr')}
            inputProps={{ dir: 'rtl' }}
          />
        </Grid>

        {/* Actions */}
        <Grid size={{ xs: 12 }}>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <Button onClick={onCancel} disabled={loading}>
              Cancel
            </Button>
            <Button type='submit' variant='contained' disabled={loading}>
              {loading ? 'Saving...' : editAssessment ? 'Update Assessment' : 'Create Assessment'}
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Box>
  )
}

export default AssessmentForm
