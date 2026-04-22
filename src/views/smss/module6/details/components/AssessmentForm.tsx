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
import type { RiskControlResponse } from '@/services/riskControlsService'
import { getRiskControls } from '@/services/riskControlsService'
import { createAssessmentAction, updateAssessmentAction } from '@/server/actions/assessmentActions'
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
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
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
  const t = useRiskTranslations()
  const f = t?.assessment?.fields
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
        ...(!isEditMode && {
          existingControls: buildControlsString(selectedControls),
          existingControlsAr: buildControlsStringAr(selectedControls)
        })
      }
      if (editAssessment) {
        const result = await updateAssessmentAction(editAssessment.id, payload)
        if (!result.success) throw new Error(result.error ?? 'Failed to update assessment')
      } else {
        const result = await createAssessmentAction(payload)
        if (!result.success) throw new Error(result.error ?? 'Failed to create assessment')
      }
      onSuccess()
    } catch (err: any) {
      setError(err?.response?.data?.message ?? t?.assessment?.saveFailed ?? '...')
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
            label={f?.assessmentDate}
            type='date'
            value={form.assessmentDate}
            onChange={set('assessmentDate')}
            InputLabelProps={{ shrink: true }}
          />
        </Grid>

        {/* Assessor (read-only, current user) */}
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label={f?.assessor} value={assessorLabel} InputProps={{ readOnly: true }} />
        </Grid>

        {/* Inherent Risk */}
        <Grid size={{ xs: 12 }}>
          <Typography variant='subtitle2' fontWeight={600} sx={{ mb: 1, color: 'text.secondary' }}>
            {f?.inherentRisk}
          </Typography>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <FormControl fullWidth required>
            <InputLabel>{f?.inherentLikelihood}</InputLabel>
            <Select value={form.inherentLikelihood} onChange={set('inherentLikelihood')} label={f?.inherentLikelihood}>
              {LIKELIHOOD_OPTIONS.map(o => (
                <MenuItem key={o.value} value={o.value}>
                  {t?.enums?.likelihood?.[String(o.value)] ?? o.englishName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <FormControl fullWidth required>
            <InputLabel>{f?.inherentSeverity}</InputLabel>
            <Select value={form.inherentSeverity} onChange={set('inherentSeverity')} label={f?.inherentSeverity}>
              {SEVERITY_OPTIONS.map(o => (
                <MenuItem key={o.value} value={o.value}>
                  {t?.enums?.severity?.[String(o.value)] ?? o.englishName}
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
            {f?.existingControls}
          </Typography>
        </Grid>

        {isEditMode ? (
          <>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label={f?.existingControlsEn}
                value={form.existingControls}
                InputProps={{ readOnly: true }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label={f?.existingControlsAr}
                value={form.existingControlsAr}
                InputProps={{ readOnly: true }}
                inputProps={{ dir: 'rtl' }}
              />
            </Grid>
          </>
        ) : (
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
                  label={f?.existingControls}
                  placeholder={controls.length === 0 ? '' : f?.selectControls}
                  helperText={controls.length === 0 ? f?.noControls : undefined}
                />
              )}
            />
          </Grid>
        )}

        {/* Residual Risk */}
        <Grid size={{ xs: 12 }}>
          <Typography variant='subtitle2' fontWeight={600} sx={{ mb: 1, color: 'text.secondary' }}>
            {f?.residualRisk}
          </Typography>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <FormControl fullWidth required>
            <InputLabel>{f?.residualLikelihood}</InputLabel>
            <Select value={form.residualLikelihood} onChange={set('residualLikelihood')} label={f?.residualLikelihood}>
              {LIKELIHOOD_OPTIONS.map(o => (
                <MenuItem key={o.value} value={o.value}>
                  {t?.enums?.likelihood?.[String(o.value)] ?? o.englishName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <FormControl fullWidth required>
            <InputLabel>{f?.residualSeverity}</InputLabel>
            <Select value={form.residualSeverity} onChange={set('residualSeverity')} label={f?.residualSeverity}>
              {SEVERITY_OPTIONS.map(o => (
                <MenuItem key={o.value} value={o.value}>
                  {t?.enums?.severity?.[String(o.value)] ?? o.englishName}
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
            <InputLabel>{f?.decision}</InputLabel>
            <Select value={form.decision} onChange={set('decision')} label={f?.decision}>
              {DECISION_OPTIONS.map(o => (
                <MenuItem key={o.value} value={o.value}>
                  {t?.enums?.decision?.[String(o.value)] ?? o.englishName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          {form.decision !== suggestedDecision && (
            <Typography variant='caption' color='text.secondary' sx={{ mt: 0.5, display: 'block' }}>
              {f?.suggested?.replace(
                '{name}',
                t?.enums?.decision?.[String(suggestedDecision)] ?? AcceptanceDecision.getEnglishName(suggestedDecision)
              )}
            </Typography>
          )}
        </Grid>

        {/* Notes */}
        <Grid size={{ xs: 12 }}>
          <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', md: 'row' } }}>
            <Box sx={{ flex: 1 }}>
              <TextField fullWidth multiline rows={3} label={f?.notesEn} value={form.notes} onChange={set('notes')} />
            </Box>
            <Box sx={{ flex: 1 }}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label={f?.notesAr}
                value={form.notesAr}
                onChange={set('notesAr')}
                inputProps={{ dir: 'rtl' }}
              />
            </Box>
          </Box>
        </Grid>

        {/* Actions */}
        <Grid size={{ xs: 12 }}>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <Button onClick={onCancel} disabled={loading}>
              {t?.common?.cancel}
            </Button>
            <Button type='submit' variant='contained' disabled={loading}>
              {loading
                ? t?.common?.saving
                : editAssessment
                  ? t?.assessment?.updateAssessment
                  : t?.assessment?.createAssessment}
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Box>
  )
}

export default AssessmentForm
