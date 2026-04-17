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
import { createReview } from '@/services/riskReviewService'
import type { RiskReviewResponse, RiskReviewCreateData } from '@/services/riskReviewService'
import { EffectivenessResult } from '@/types/risk/enums'

type Props = {
  riskId: string
  onSuccess: (review: RiskReviewResponse) => void
  onCancel: () => void
}

const EFFECTIVENESS_OPTIONS = [
  { value: EffectivenessResult.Effective, label: 'Effective' },
  { value: EffectivenessResult.PartiallyEffective, label: 'Partially Effective' },
  { value: EffectivenessResult.NotEffective, label: 'Not Effective' }
]

const ReviewForm = ({ riskId, onSuccess, onCancel }: Props) => {
  const [reviewDate, setReviewDate] = useState(new Date().toISOString().split('T')[0])
  const [effectivenessResult, setEffectivenessResult] = useState<number>(EffectivenessResult.Effective)
  const [effectivenessNotes, setEffectivenessNotes] = useState('')
  const [requiresUpdate, setRequiresUpdate] = useState(false)
  const [newActions, setNewActions] = useState('')
  const [newActionsAr, setNewActionsAr] = useState('')
  const [nextReviewDate, setNextReviewDate] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const handleSubmit = async () => {
    setError(null)
    if (!reviewDate) {
      setError('Review date is required.')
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
      const result = await createReview(payload)
      onSuccess(result)
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to create review.')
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
          label='Review Date'
          type='date'
          size='small'
          required
          value={reviewDate}
          onChange={e => setReviewDate(e.target.value)}
          InputLabelProps={{ shrink: true }}
        />
        <FormControl size='small' required>
          <InputLabel>Effectiveness Result</InputLabel>
          <Select
            label='Effectiveness Result'
            value={effectivenessResult}
            onChange={e => setEffectivenessResult(Number(e.target.value))}
          >
            {EFFECTIVENESS_OPTIONS.map(opt => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <TextField
          label='Effectiveness Notes'
          size='small'
          multiline
          minRows={3}
          value={effectivenessNotes}
          onChange={e => setEffectivenessNotes(e.target.value)}
          sx={{ gridColumn: '1 / -1' }}
        />
        <TextField
          label='New Actions (EN)'
          size='small'
          multiline
          minRows={2}
          value={newActions}
          onChange={e => setNewActions(e.target.value)}
        />
        <TextField
          label='New Actions (AR)'
          size='small'
          multiline
          minRows={2}
          value={newActionsAr}
          onChange={e => setNewActionsAr(e.target.value)}
          inputProps={{ dir: 'rtl' }}
        />
        <TextField
          label='Next Review Date'
          type='date'
          size='small'
          value={nextReviewDate}
          onChange={e => setNextReviewDate(e.target.value)}
          InputLabelProps={{ shrink: true }}
        />
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <FormControlLabel
            control={<Checkbox checked={requiresUpdate} onChange={e => setRequiresUpdate(e.target.checked)} />}
            label={<Typography variant='body2'>Requires Update</Typography>}
          />
        </Box>
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
        <Button variant='outlined' onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button
          variant='contained'
          onClick={handleSubmit}
          disabled={saving}
          startIcon={saving ? <CircularProgress size={16} color='inherit' /> : undefined}
        >
          Create Review
        </Button>
      </Box>
    </Box>
  )
}

export default ReviewForm
