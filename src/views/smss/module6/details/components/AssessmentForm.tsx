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
  Tooltip,
  Paper,
  CircularProgress
} from '@mui/material'

import { useSession } from 'next-auth/react'

import type { RiskAssessmentData, RiskAssessmentResponse } from '@/services/riskAssessmentService'
import type { RiskControlResponse } from '@/services/riskControlsService'
import { getRiskControls } from '@/services/riskControlsService'
import { createAssessmentAction, updateAssessmentAction } from '@/server/actions/assessmentActions'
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
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import { AcceptanceDecision } from '@/types/risk/enums'
import { getControlTypeName } from '@/constants/controlTypes'
import { useLocale } from '@/app/[lang]/(modules)/risk-management/_context/LocaleContext'

// ── Design system ─────────────────────────────────────────────────────────────
const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '14px',
    transition: 'box-shadow 0.2s, border-color 0.2s',
    '& fieldset': { borderColor: 'divider', borderWidth: '1.5px' },
    '&:hover fieldset': { borderColor: 'primary.light' },
    '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' },
    '&.Mui-focused': { boxShadow: '0 0 0 3px rgba(var(--mui-palette-primary-mainChannel) / 0.12)' }
  },
  '& .MuiInputLabel-root.Mui-focused': { color: 'primary.main' },
  '& .MuiInputLabel-root': { fontSize: '0.875rem' },
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem' }
}

const SectionHeader = ({
  icon,
  color,
  title,
  subtitle
}: {
  icon: string
  color: string
  title: string
  subtitle?: string
}) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 2,
      mb: 2.5,
      pb: 2,
      borderBottom: '1.5px solid',
      borderColor: 'divider'
    }}
  >
    <Box
      sx={{
        width: 36,
        height: 36,
        borderRadius: '10px',
        background: `linear-gradient(135deg, var(--mui-palette-${color}-light), var(--mui-palette-${color}-dark))`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: `0 3px 8px rgba(var(--mui-palette-${color}-mainChannel) / 0.3)`
      }}
    >
      <i className={icon} style={{ fontSize: 16, color: 'white' }} />
    </Box>
    <Box>
      <Typography variant='subtitle1' fontWeight={700} color='text.primary' sx={{ lineHeight: 1.2 }}>
        {title}
      </Typography>
      {subtitle && (
        <Typography variant='caption' color='text.secondary' sx={{ mt: 0.25, display: 'block' }}>
          {subtitle}
        </Typography>
      )}
    </Box>
  </Box>
)

// ── Risk score preview ────────────────────────────────────────────────────────
const RiskScorePreview = ({
  likelihood,
  severity,
  accentColor,
  label,
  translations
}: {
  likelihood: number
  severity: number
  accentColor: string
  label: string
  translations?: any
}) => {
  const score = calcRiskScore(likelihood, severity)
  const level = calcRiskLevel(score)
  const chipColor = getRiskLevelMuiColor(level)

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        border: '1.5px solid',
        borderColor: 'divider',
        borderRadius: '14px',
        textAlign: 'center',
        borderTop: `3px solid var(--mui-palette-${accentColor}-main)`,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 0.75
      }}
    >
      <Typography
        variant='caption'
        color='text.disabled'
        sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}
      >
        {label}
      </Typography>
      <Typography variant='h4' fontWeight={800} color={`${accentColor}.main`} sx={{ lineHeight: 1 }}>
        {score}
      </Typography>
      <Chip
        label={getRiskLevelLabel(level, translations?.enums?.riskLevel)}
        color={chipColor}
        size='small'
        variant='tonal'
        sx={{ fontWeight: 700, fontSize: '0.72rem' }}
      />
    </Paper>
  )
}

// ── Types ─────────────────────────────────────────────────────────────────────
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

// ── Component ─────────────────────────────────────────────────────────────────
const AssessmentForm = ({ riskId, editAssessment, prefillLikelihood, prefillSeverity, onSuccess, onCancel }: Props) => {
  const isEditMode = !!editAssessment
  const { data: session } = useSession()
  const t = useRiskTranslations()
  const f = t?.assessment?.fields
  const locale = useLocale()
  const isAr = locale === 'ar'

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
  const [controls, setControls] = useState<RiskControlResponse[]>([])
  const [selectedControls, setSelectedControls] = useState<RiskControlResponse[]>([])

  useEffect(() => {
    if (isEditMode || !riskId) return
    getRiskControls(riskId)
      .then(data => setControls((data || []).sort((a, b) => a.controlType - b.controlType)))
      .catch(() => {})
  }, [riskId, isEditMode])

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
      setError(err?.response?.data?.message ?? t?.assessment?.saveFailed ?? 'Failed to save assessment.')
    } finally {
      setLoading(false)
    }
  }

  const residualLevel = calcRiskLevel(calcRiskScore(form.residualLikelihood, form.residualSeverity))
  const suggestedDecision = suggestDecision(residualLevel)

  const DECISION_META: Record<number, { icon: string; color: 'success' | 'warning' | 'error' }> = {
    [AcceptanceDecision.Accept]: { icon: 'ri-checkbox-circle-line', color: 'success' },
    [AcceptanceDecision.Reduce]: { icon: 'ri-arrow-down-circle-line', color: 'warning' },
    [AcceptanceDecision.Stop]: { icon: 'ri-stop-circle-line', color: 'error' }
  }

  return (
    <Box component='form' onSubmit={handleSubmit} sx={{ p: 2.5 }}>
      {/* Page heading */}
      <Box sx={{ textAlign: 'center', mb: 3.5 }}>
        <Box
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 52,
            height: 52,
            borderRadius: '14px',
            bgcolor: 'primary.lighter',
            mb: 1.5
          }}
        >
          <i className='ri-survey-line' style={{ fontSize: 26, color: 'var(--mui-palette-primary-main)' }} />
        </Box>
        <Typography variant='h5' fontWeight={700} gutterBottom>
          {isEditMode ? t?.assessment?.editAssessment : t?.assessment?.conductAssessment}
        </Typography>
        <Typography variant='body2' color='text.secondary' sx={{ maxWidth: 480, mx: 'auto' }}>
          {isEditMode
            ? (f?.editSubtitle ?? 'Update the risk assessment details below')
            : (f?.newSubtitle ?? 'Evaluate inherent and residual risk levels for this risk')}
        </Typography>
      </Box>

      {error && (
        <Alert severity='error' onClose={() => setError(null)} sx={{ mb: 2.5, borderRadius: '14px' }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={2.5}>
        {/* ── Section 1: Assessment Info ── */}
        <Grid size={{ xs: 12 }}>
          <SectionHeader
            icon='ri-calendar-check-line'
            color='primary'
            title={f?.assessmentInfoTitle ?? f?.assessmentDate ?? 'Assessment Information'}
            subtitle={f?.assessmentInfoSubtitle ?? 'Date and assessor details'}
          />
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                required
                label={f?.assessmentDate ?? 'Assessment Date'}
                type='date'
                value={form.assessmentDate}
                onChange={set('assessmentDate')}
                InputLabelProps={{ shrink: true }}
                sx={fieldSx}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label={f?.assessor ?? 'Assessor'}
                value={assessorLabel}
                InputProps={{ readOnly: true }}
                sx={{
                  ...fieldSx,
                  '& .MuiOutlinedInput-root': {
                    ...fieldSx['& .MuiOutlinedInput-root'],
                    bgcolor: 'action.hover'
                  }
                }}
              />
            </Grid>
          </Grid>
        </Grid>

        {/* ── Section 2: Inherent Risk ── */}
        <Grid size={{ xs: 12 }}>
          <SectionHeader
            icon='ri-alert-line'
            color='error'
            title={f?.inherentRisk ?? 'Inherent Risk'}
            subtitle={f?.inherentRiskSubtitle ?? 'Risk level before any controls are applied'}
          />
          <Grid container spacing={2} alignItems='stretch'>
            <Grid size={{ xs: 12, md: 5 }}>
              <FormControl fullWidth required>
                <InputLabel sx={{ fontSize: '0.875rem' }}>{f?.inherentLikelihood ?? 'Likelihood'}</InputLabel>
                <Select
                  value={form.inherentLikelihood}
                  onChange={set('inherentLikelihood')}
                  label={f?.inherentLikelihood ?? 'Likelihood'}
                  sx={fieldSx}
                >
                  {LIKELIHOOD_OPTIONS.map(o => (
                    <MenuItem key={o.value} value={o.value}>
                      <Box>
                        <Typography variant='body2' fontWeight={500}>
                          {t?.enums?.likelihood?.[String(o.value)] ?? o.englishName}
                        </Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, md: 5 }}>
              <FormControl fullWidth required>
                <InputLabel sx={{ fontSize: '0.875rem' }}>{f?.inherentSeverity ?? 'Severity'}</InputLabel>
                <Select
                  value={form.inherentSeverity}
                  onChange={set('inherentSeverity')}
                  label={f?.inherentSeverity ?? 'Severity'}
                  sx={fieldSx}
                >
                  {SEVERITY_OPTIONS.map(o => (
                    <MenuItem key={o.value} value={o.value}>
                      <Typography variant='body2' fontWeight={500}>
                        {t?.enums?.severity?.[String(o.value)] ?? o.englishName}
                      </Typography>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, md: 2 }}>
              <RiskScorePreview
                likelihood={form.inherentLikelihood}
                severity={form.inherentSeverity}
                accentColor='error'
                label={f?.inherentRisk ?? 'Inherent'}
                translations={t}
              />
            </Grid>
          </Grid>
        </Grid>

        {/* ── Section 3: Existing Controls ── */}
        <Grid size={{ xs: 12 }}>
          <SectionHeader
            icon='ri-shield-flash-line'
            color='info'
            title={f?.existingControls ?? 'Existing Controls'}
            subtitle={
              isEditMode
                ? (f?.existingControlsSubtitleEdit ?? 'Controls applied to this risk')
                : (f?.existingControlsSubtitleNew ?? 'Select controls already in place')
            }
          />
          {isEditMode ? (
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label={f?.existingControlsEn ?? 'Existing Controls (EN)'}
                  value={form.existingControls}
                  InputProps={{ readOnly: true }}
                  sx={{
                    ...fieldSx,
                    '& .MuiOutlinedInput-root': { ...fieldSx['& .MuiOutlinedInput-root'], bgcolor: 'action.hover' }
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label={f?.existingControlsAr ?? 'Existing Controls (AR)'}
                  value={form.existingControlsAr}
                  InputProps={{ readOnly: true }}
                  inputProps={{ dir: 'rtl' }}
                  sx={{
                    ...fieldSx,
                    '& .MuiOutlinedInput-root': { ...fieldSx['& .MuiOutlinedInput-root'], bgcolor: 'action.hover' }
                  }}
                />
              </Grid>
            </Grid>
          ) : (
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
              groupBy={option => getControlTypeName(option.controlType, isAr ? 'ar' : 'en')}
              renderTags={(value, getTagProps) =>
                value.map((option, index) => {
                  const { key, ...tagProps } = getTagProps({ index })

                  return (
                    <Tooltip key={key ?? option.id} title={`${option.description} / ${option.descriptionAr}`}>
                      <Chip
                        {...tagProps}
                        label={option.controlNumber || option.description}
                        size='small'
                        sx={{ borderRadius: '8px', fontWeight: 600 }}
                      />
                    </Tooltip>
                  )
                })
              }
              renderInput={params => (
                <TextField
                  {...params}
                  label={f?.existingControls ?? 'Existing Controls'}
                  placeholder={controls.length === 0 ? '' : (f?.selectControls ?? 'Select controls…')}
                  helperText={controls.length === 0 ? f?.noControls : undefined}
                  sx={fieldSx}
                />
              )}
            />
          )}
        </Grid>

        {/* ── Section 4: Residual Risk ── */}
        <Grid size={{ xs: 12 }}>
          <SectionHeader
            icon='ri-shield-check-line'
            color='success'
            title={f?.residualRisk ?? 'Residual Risk'}
            subtitle={f?.residualRiskSubtitle ?? 'Risk level after controls are applied'}
          />
          <Grid container spacing={2} alignItems='stretch'>
            <Grid size={{ xs: 12, md: 5 }}>
              <FormControl fullWidth required>
                <InputLabel sx={{ fontSize: '0.875rem' }}>{f?.residualLikelihood ?? 'Likelihood'}</InputLabel>
                <Select
                  value={form.residualLikelihood}
                  onChange={set('residualLikelihood')}
                  label={f?.residualLikelihood ?? 'Likelihood'}
                  sx={fieldSx}
                >
                  {LIKELIHOOD_OPTIONS.map(o => (
                    <MenuItem key={o.value} value={o.value}>
                      <Typography variant='body2' fontWeight={500}>
                        {t?.enums?.likelihood?.[String(o.value)] ?? o.englishName}
                      </Typography>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, md: 5 }}>
              <FormControl fullWidth required>
                <InputLabel sx={{ fontSize: '0.875rem' }}>{f?.residualSeverity ?? 'Severity'}</InputLabel>
                <Select
                  value={form.residualSeverity}
                  onChange={set('residualSeverity')}
                  label={f?.residualSeverity ?? 'Severity'}
                  sx={fieldSx}
                >
                  {SEVERITY_OPTIONS.map(o => (
                    <MenuItem key={o.value} value={o.value}>
                      <Typography variant='body2' fontWeight={500}>
                        {t?.enums?.severity?.[String(o.value)] ?? o.englishName}
                      </Typography>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, md: 2 }}>
              <RiskScorePreview
                likelihood={form.residualLikelihood}
                severity={form.residualSeverity}
                accentColor='success'
                label={f?.residualRisk ?? 'Residual'}
                translations={t}
              />
            </Grid>
          </Grid>
        </Grid>

        {/* ── Section 5: Decision ── */}
        <Grid size={{ xs: 12 }}>
          <SectionHeader
            icon='ri-checkbox-circle-line'
            color='warning'
            title={f?.decision ?? 'Decision'}
            subtitle={f?.decisionSubtitle ?? 'Risk acceptance decision based on residual risk level'}
          />
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth required>
                <InputLabel sx={{ fontSize: '0.875rem' }}>{f?.decision ?? 'Decision'}</InputLabel>
                <Select
                  value={form.decision}
                  onChange={set('decision')}
                  label={f?.decision ?? 'Decision'}
                  sx={fieldSx}
                  renderValue={val => {
                    const meta = DECISION_META[val as number]

                    const label =
                      t?.enums?.decision?.[String(val)] ?? AcceptanceDecision.getEnglishName(val as AcceptanceDecision)

                    return (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {meta && (
                          <i
                            className={meta.icon}
                            style={{ fontSize: 16, color: `var(--mui-palette-${meta.color}-main)` }}
                          />
                        )}
                        <Typography variant='body2' fontWeight={500}>
                          {label}
                        </Typography>
                      </Box>
                    )
                  }}
                >
                  {DECISION_OPTIONS.map(o => {
                    const meta = DECISION_META[o.value]

                    return (
                      <MenuItem key={o.value} value={o.value}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          {meta && (
                            <Box
                              sx={{
                                width: 28,
                                height: 28,
                                borderRadius: '8px',
                                bgcolor: `${meta.color}.lighter`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0
                              }}
                            >
                              <i
                                className={meta.icon}
                                style={{ fontSize: 14, color: `var(--mui-palette-${meta.color}-main)` }}
                              />
                            </Box>
                          )}
                          <Typography variant='body2' fontWeight={500}>
                            {t?.enums?.decision?.[String(o.value)] ?? o.englishName}
                          </Typography>
                        </Box>
                      </MenuItem>
                    )
                  })}
                </Select>
              </FormControl>
              {form.decision !== suggestedDecision && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 1 }}>
                  <i className='ri-lightbulb-line' style={{ fontSize: 13, color: 'var(--mui-palette-warning-main)' }} />
                  <Typography variant='caption' color='warning.main' fontWeight={500}>
                    {f?.suggested?.replace(
                      '{name}',
                      t?.enums?.decision?.[String(suggestedDecision)] ??
                        AcceptanceDecision.getEnglishName(suggestedDecision)
                    )}
                  </Typography>
                </Box>
              )}
            </Grid>
          </Grid>
        </Grid>

        {/* ── Section 6: Notes ── */}
        <Grid size={{ xs: 12 }}>
          <SectionHeader
            icon='ri-sticky-note-line'
            color='secondary'
            title={f?.notesTitle ?? f?.notesEn ?? 'Notes'}
            subtitle={f?.notesSubtitle ?? 'Additional notes about this assessment (optional)'}
          />
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label={f?.notesEn ?? 'Notes (EN)'}
                value={form.notes}
                onChange={set('notes')}
                sx={fieldSx}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label={f?.notesAr ?? 'Notes (AR)'}
                value={form.notesAr}
                onChange={set('notesAr')}
                inputProps={{ dir: 'rtl' }}
                sx={fieldSx}
              />
            </Grid>
          </Grid>
        </Grid>

        {/* ── Actions ── */}
        <Grid size={{ xs: 12 }}>
          <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'flex-end', pt: 1 }}>
            <Button
              onClick={onCancel}
              disabled={loading}
              variant='outlined'
              sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px', minWidth: 100 }}
            >
              {t?.common?.cancel}
            </Button>
            <PermissionGate permission={PERMISSIONS.RISKS.ASSESS}>
              <Button
                type='submit'
                variant='contained'
                disabled={loading}
                startIcon={loading ? <CircularProgress size={16} color='inherit' /> : undefined}
                sx={{
                  textTransform: 'none',
                  fontWeight: 700,
                  borderRadius: '6px',
                  minWidth: 140,
                  background:
                    'linear-gradient(135deg, var(--mui-palette-primary-light), var(--mui-palette-primary-dark))',
                  boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel) / 0.35)'
                }}
              >
                {loading
                  ? t?.common?.saving
                  : editAssessment
                    ? t?.assessment?.updateAssessment
                    : t?.assessment?.createAssessment}
              </Button>
            </PermissionGate>
          </Box>
        </Grid>
      </Grid>
    </Box>
  )
}

export default AssessmentForm
