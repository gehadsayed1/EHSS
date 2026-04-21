'use client'

import { useState } from 'react'
import {
  Box,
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
  Typography
} from '@mui/material'
import type { RiskReviewResponse, RiskReviewCreateData } from '@/services/riskReviewService'
import { createReviewAction } from '@/server/actions/reviewActions'
import { EffectivenessResult } from '@/types/risk/enums'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'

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
    { value: EffectivenessResult.Effective, label: t?.enums?.effectiveness?.['0'] },
    { value: EffectivenessResult.PartiallyEffective, label: t?.enums?.effectiveness?.['1'] },
    { value: EffectivenessResult.NotEffective, label: t?.enums?.effectiveness?.['2'] }
  ]

  const handleSubmit = async () => {
    setError(null)
    if (!reviewDate) {
      setError(t?.review?.validation?.dateRequired ?? '...')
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
      setError(err?.response?.data?.message || err?.message || (t?.review?.createFailed ?? '...'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
      {error && (
        <Alert severity='error' onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
        <TextField
          label={f?.reviewDate}
          type='date'
          size='small'
          required
          value={reviewDate}
          onChange={e => setReviewDate(e.target.value)}
          InputLabelProps={{ shrink: true }}
        />
        <FormControl size='small' required>
          <InputLabel>{f?.effectivenessResult}</InputLabel>
          <Select
            label={f?.effectivenessResult}
            value={effectivenessResult}
            onChange={e => setEffectivenessResult(Number(e.target.value))}
          >
            {effectivenessOptions.map(o => (
              <MenuItem key={o.value} value={o.value}>
                {o.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <TextField
          label={f?.effectivenessNotes}
          size='small'
          multiline
          minRows={3}
          value={effectivenessNotes}
          onChange={e => setEffectivenessNotes(e.target.value)}
          sx={{ gridColumn: '1 / -1' }}
        />
        <TextField
          label={f?.newActionsEn}
          size='small'
          multiline
          minRows={2}
          value={newActions}
          onChange={e => setNewActions(e.target.value)}
        />
        <TextField
          label={f?.newActionsAr}
          size='small'
          multiline
          minRows={2}
          value={newActionsAr}
          onChange={e => setNewActionsAr(e.target.value)}
          inputProps={{ dir: 'rtl' }}
        />
        <TextField
          label={f?.nextReviewDate}
          type='date'
          size='small'
          value={nextReviewDate}
          onChange={e => setNextReviewDate(e.target.value)}
          InputLabelProps={{ shrink: true }}
        />
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <FormControlLabel
            control={<Checkbox checked={requiresUpdate} onChange={e => setRequiresUpdate(e.target.checked)} />}
            label={<Typography variant='body2'>{f?.requiresUpdate}</Typography>}
          />
        </Box>
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
        <Button variant='outlined' onClick={onCancel} disabled={saving}>
          {t?.common?.cancel}
        </Button>
        <Button
          variant='contained'
          onClick={handleSubmit}
          disabled={saving}
          startIcon={saving ? <CircularProgress size={16} color='inherit' /> : undefined}
        >
          {t?.review?.addReview}
        </Button>
      </Box>
    </Box>
  )
}

export default ReviewForm
