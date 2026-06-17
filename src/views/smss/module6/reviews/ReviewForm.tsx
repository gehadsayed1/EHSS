'use client'

import { useState } from 'react'

import {
  Box,
  Grid,
  TextField,
  Button,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox,
  Typography,
  Paper,
  Chip
} from '@mui/material'

import type { RiskReviewResponse, RiskReviewCreateData } from '@/services/riskReviewService'
import { createReviewAction } from '@/server/actions/reviewActions'
import { EffectivenessResult } from '@/types/risk/enums'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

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

// ── Effectiveness config ──────────────────────────────────────────────────────
const EFF_META: Record<number, { icon: string; color: 'success' | 'warning' | 'error' }> = {
  [EffectivenessResult.Effective]: { icon: 'ri-checkbox-circle-line', color: 'success' },
  [EffectivenessResult.PartiallyEffective]: { icon: 'ri-error-warning-line', color: 'warning' },
  [EffectivenessResult.NotEffective]: { icon: 'ri-close-circle-line', color: 'error' }
}

// ── Props ─────────────────────────────────────────────────────────────────────
type Props = {
  riskId: string
  onSuccess: (review: RiskReviewResponse) => void
  onCancel: () => void
}

const ReviewForm = ({ riskId, onSuccess, onCancel }: Props) => {
  const t = useRiskTranslations()
  const f = t?.review?.fields

  const [reviewDate, setReviewDate] = useState(new Date().toISOString().split('T')[0])
  const [effectivenessResult, setEffectivenessResult] = useState<number>(EffectivenessResult.Effective)
  const [effectivenessNotes, setEffectivenessNotes] = useState('')
  const [requiresUpdate, setRequiresUpdate] = useState(false)
  const [newActions, setNewActions] = useState('')
  const [newActionsAr, setNewActionsAr] = useState('')
  const [nextReviewDate, setNextReviewDate] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const effectivenessOptions = [
    { value: EffectivenessResult.Effective, label: t?.enums?.effectiveness?.['0'] ?? 'Effective' },
    { value: EffectivenessResult.PartiallyEffective, label: t?.enums?.effectiveness?.['1'] ?? 'Partially Effective' },
    { value: EffectivenessResult.NotEffective, label: t?.enums?.effectiveness?.['2'] ?? 'Not Effective' }
  ]

  const handleSubmit = async () => {
    setError(null)

    if (!reviewDate) {
      setError(t?.review?.validation?.dateRequired ?? 'Review date is required.')
      
return
    }

    const payload: RiskReviewCreateData = {
      riskRegisterId: riskId,
      reviewDate,
      effectivenessResult,
      effectivenessNotes: effectivenessNotes || undefined,
      requiresUpdate,
      newActions: newActions || undefined,
      newActionsAr: newActionsAr || undefined,
      nextReviewDate: nextReviewDate || undefined
    }

    setSaving(true)

    try {
      const result = await createReviewAction(payload)

      if (!result.success || !result.data) throw new Error(result.error ?? 'Failed to create review')
      onSuccess(result.data)
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || (t?.review?.createFailed ?? 'Failed to create review.'))
    } finally {
      setSaving(false)
    }
  }

  const currentMeta = EFF_META[effectivenessResult]

  return (
    <Box sx={{ p: 2.5 }}>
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
          <i className='ri-search-eye-line' style={{ fontSize: 26, color: 'var(--mui-palette-primary-main)' }} />
        </Box>
        <Typography variant='h5' fontWeight={700} gutterBottom>
          {t?.review?.addReview ?? 'Add Review'}
        </Typography>
        <Typography variant='body2' color='text.secondary' sx={{ maxWidth: 480, mx: 'auto' }}>
          {t?.review?.dialogSubtitle ?? 'Record the effectiveness review for this risk'}
        </Typography>
      </Box>

      {error && (
        <Alert severity='error' onClose={() => setError(null)} sx={{ mb: 2.5, borderRadius: '14px' }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={2.5}>
        {/* ── Section 1: Review Details ── */}
        <Grid size={{ xs: 12 }}>
          <SectionHeader
            icon='ri-calendar-check-line'
            color='primary'
            title={f?.reviewDate ?? 'Review Details'}
            subtitle={f?.reviewDetailsSubtitle ?? 'Date and effectiveness assessment'}
          />
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography
                variant='caption'
                fontWeight={600}
                color='text.secondary'
                sx={{ display: 'block', mb: 0.75, fontSize: '0.8rem' }}
              >
                {f?.reviewDate ?? 'Review Date'} *
              </Typography>
              <TextField
                fullWidth
                required
                type='date'
                value={reviewDate}
                onChange={e => setReviewDate(e.target.value)}
                sx={fieldSx}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography
                variant='caption'
                fontWeight={600}
                color='text.secondary'
                sx={{ display: 'block', mb: 0.75, fontSize: '0.8rem' }}
              >
                {f?.effectivenessResult ?? 'Effectiveness'} *
              </Typography>
              <Select
                fullWidth
                value={effectivenessResult}
                onChange={e => setEffectivenessResult(Number(e.target.value))}
                renderValue={val => {
                  const meta = EFF_META[val as number]
                  const opt = effectivenessOptions.find(o => o.value === val)

                  
return (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {meta && (
                        <i
                          className={meta.icon}
                          style={{ fontSize: 16, color: `var(--mui-palette-${meta.color}-main)` }}
                        />
                      )}
                      <Typography variant='body2' fontWeight={500}>
                        {opt?.label}
                      </Typography>
                    </Box>
                  )
                }}
                sx={{
                  borderRadius: '14px',
                  fontSize: '0.875rem',
                  transition: 'box-shadow 0.2s, border-color 0.2s',
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'var(--mui-palette-divider)',
                    borderWidth: '1.5px'
                  },
                  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--mui-palette-primary-light)' },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'var(--mui-palette-primary-main)',
                    borderWidth: '2px'
                  },
                  '&.Mui-focused': { boxShadow: '0 0 0 3px rgba(var(--mui-palette-primary-mainChannel) / 0.12)' }
                }}
              >
                {effectivenessOptions.map(o => {
                  const meta = EFF_META[o.value]

                  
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
                          {o.label}
                        </Typography>
                      </Box>
                    </MenuItem>
                  )
                })}
              </Select>
            </Grid>

            {/* Effectiveness result preview */}
            {currentMeta && (
              <Grid size={{ xs: 12 }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 1.5,
                    border: '1.5px solid',
                    borderColor: `${currentMeta.color}.light`,
                    borderRadius: '14px',
                    bgcolor: `${currentMeta.color}.lighter`,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5
                  }}
                >
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: '10px',
                      background: `linear-gradient(135deg, var(--mui-palette-${currentMeta.color}-light), var(--mui-palette-${currentMeta.color}-dark))`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <i className={currentMeta.icon} style={{ fontSize: 18, color: 'white' }} />
                  </Box>
                  <Box>
                    <Typography
                      variant='caption'
                      color='text.disabled'
                      sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, display: 'block' }}
                    >
                      {f?.effectivenessResult ?? 'Effectiveness'}
                    </Typography>
                    <Chip
                      label={effectivenessOptions.find(o => o.value === effectivenessResult)?.label}
                      color={currentMeta.color}
                      size='small'
                      variant='tonal'
                      sx={{ fontWeight: 700, mt: 0.25 }}
                    />
                  </Box>
                </Paper>
              </Grid>
            )}

            <Grid size={{ xs: 12 }}>
              <Typography
                variant='caption'
                fontWeight={600}
                color='text.secondary'
                sx={{ display: 'block', mb: 0.75, fontSize: '0.8rem' }}
              >
                {f?.effectivenessNotes ?? 'Effectiveness Notes'}
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={3}
                value={effectivenessNotes}
                onChange={e => setEffectivenessNotes(e.target.value)}
                placeholder={f?.effectivenessNotesPlaceholder ?? 'Describe the effectiveness of current controls…'}
                sx={fieldSx}
              />
            </Grid>
          </Grid>
        </Grid>

        {/* ── Section 2: Actions & Next Review ── */}
        <Grid size={{ xs: 12 }}>
          <SectionHeader
            icon='ri-task-line'
            color='warning'
            title={f?.newActions ?? 'Corrective Actions & Next Review'}
            subtitle={f?.newActionsSubtitle ?? 'Corrective actions required and next review schedule'}
          />
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography
                variant='caption'
                fontWeight={600}
                color='text.secondary'
                sx={{ display: 'block', mb: 0.75, fontSize: '0.8rem' }}
              >
                {f?.newActionsEn ?? 'Corrective Actions (English)'}
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={3}
                value={newActions}
                onChange={e => setNewActions(e.target.value)}
                placeholder={f?.newActionsPlaceholder ?? 'Describe corrective actions to be taken…'}
                sx={fieldSx}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography
                variant='caption'
                fontWeight={600}
                color='text.secondary'
                sx={{ display: 'block', mb: 0.75, fontSize: '0.8rem' }}
              >
                {f?.newActionsAr ?? 'Corrective Actions (Arabic)'}
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={3}
                value={newActionsAr}
                onChange={e => setNewActionsAr(e.target.value)}
                inputProps={{ dir: 'rtl' }}
                sx={fieldSx}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography
                variant='caption'
                fontWeight={600}
                color='text.secondary'
                sx={{ display: 'block', mb: 0.75, fontSize: '0.8rem' }}
              >
                {f?.nextReviewDate ?? 'Next Review Date'}
              </Typography>
              <TextField
                fullWidth
                type='date'
                value={nextReviewDate}
                onChange={e => setNextReviewDate(e.target.value)}
                sx={fieldSx}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  border: '1.5px solid',
                  borderColor: requiresUpdate ? 'warning.light' : 'divider',
                  borderRadius: '14px',
                  bgcolor: requiresUpdate ? 'warning.lighter' : 'action.hover',
                  transition: 'all 0.2s',
                  cursor: 'pointer',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center'
                }}
                onClick={() => setRequiresUpdate(v => !v)}
              >
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={requiresUpdate}
                      onChange={e => setRequiresUpdate(e.target.checked)}
                      color='warning'
                      sx={{ '& .MuiSvgIcon-root': { fontSize: 20 } }}
                    />
                  }
                  label={
                    <Box>
                      <Typography
                        variant='body2'
                        fontWeight={600}
                        color={requiresUpdate ? 'warning.dark' : 'text.primary'}
                      >
                        {f?.requiresUpdate ?? 'Requires Update'}
                      </Typography>
                      <Typography variant='caption' color='text.secondary'>
                        {f?.requiresUpdateHint ?? 'Mark if this risk requires a risk register update'}
                      </Typography>
                    </Box>
                  }
                  sx={{ m: 0, width: '100%' }}
                />
              </Paper>
            </Grid>
          </Grid>
        </Grid>

        {/* ── Actions ── */}
        <Grid size={{ xs: 12 }}>
          <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'flex-end', pt: 1 }}>
            <Button
              variant='outlined'
              onClick={onCancel}
              disabled={saving}
              sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px', minWidth: 100 }}
            >
              {t?.common?.cancel}
            </Button>
            <PermissionGate permission={PERMISSIONS.RISK_REVIEWS.CREATE}>
              <Button
                variant='contained'
                onClick={handleSubmit}
                disabled={saving}
                startIcon={saving ? <CircularProgress size={16} color='inherit' /> : <i className='ri-add-line' />}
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
                {saving ? (t?.common?.saving ?? 'Saving…') : (t?.review?.addReview ?? 'Add Review')}
              </Button>
            </PermissionGate>
          </Box>
        </Grid>
      </Grid>
    </Box>
  )
}

export default ReviewForm
