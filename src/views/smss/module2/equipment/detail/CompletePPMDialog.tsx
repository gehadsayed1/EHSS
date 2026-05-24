'use client'

import { useState } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  CircularProgress,
  Alert,
  Typography
} from '@mui/material'
import { useParams } from 'next/navigation'
import type { PPMDTO, CompletePPMPayload } from '@/types/equipment'
import { completePPMAction } from '@/server/actions/equipmentActions'
import { useEquipmentTranslations } from '@/hooks/useEquipmentTranslations'

interface CompletePPMDialogProps {
  open: boolean
  ppm: PPMDTO
  equipmentId: string
  onClose: () => void
  onSuccess: (updatedPpm: PPMDTO) => void
}

const CompletePPMDialog = ({ open, ppm, equipmentId, onClose, onSuccess }: CompletePPMDialogProps) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const t = useEquipmentTranslations()

  const today = new Date().toISOString().split('T')[0]
  const [completedDate, setCompletedDate] = useState(today)
  const [nextPpmDate, setNextPpmDate] = useState('')
  const [partsReplaced, setPartsReplaced] = useState('')
  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState('')

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}
    if (!completedDate) newErrors.completedDate = t?.validation?.dateRequired ?? 'Completed date is required'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async () => {
    if (!validate()) return
    setSaving(true)
    setServerError('')

    const payload: CompletePPMPayload = {
      ppmId: ppm.id,
      completedDate,
      nextPpmDate: nextPpmDate || undefined,
      partsReplaced: partsReplaced || undefined,
      notes: notes || undefined
    }

    try {
      const result = await completePPMAction(ppm.id, equipmentId, payload)
      if (result.success && result.data) {
        onSuccess(result.data)
      } else {
        setServerError(result.error ?? t?.ppms?.complete?.failed ?? 'Failed to complete PPM')
      }
    } catch {
      setServerError(t?.common?.unexpectedError ?? 'An unexpected error occurred')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onClose={() => !saving && onClose()} fullWidth maxWidth='sm'>
      <DialogTitle sx={{ fontWeight: 700 }}>{t?.ppms?.complete?.dialogTitle ?? 'Complete PPM'}</DialogTitle>

      <DialogContent dividers sx={{ py: 3 }}>
        {serverError && (
          <Alert severity='error' sx={{ mb: 3, borderRadius: '10px' }}>
            {serverError}
          </Alert>
        )}

        <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
          {isAr ? `إكمال الصيانة الوقائية: ${ppm.ppmNumber}` : `Completing PPM: ${ppm.ppmNumber}`}
        </Typography>

        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              size='small'
              type='date'
              label={t?.ppms?.complete?.completedDate ?? 'Completed Date'}
              value={completedDate}
              onChange={e => {
                setCompletedDate(e.target.value)
                if (errors.completedDate) setErrors(prev => ({ ...prev, completedDate: '' }))
              }}
              slotProps={{ inputLabel: { shrink: true } }}
              error={!!errors.completedDate}
              helperText={errors.completedDate}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              size='small'
              type='date'
              label={t?.ppms?.complete?.nextPpmDate ?? 'Next PPM Date'}
              value={nextPpmDate}
              onChange={e => setNextPpmDate(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              size='small'
              label={t?.ppms?.complete?.partsReplaced ?? 'Parts Replaced (Optional)'}
              value={partsReplaced}
              onChange={e => setPartsReplaced(e.target.value)}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              size='small'
              multiline
              rows={3}
              label={t?.ppms?.complete?.notes ?? 'Notes (Optional)'}
              value={notes}
              onChange={e => setNotes(e.target.value)}
            />
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 3, gap: 1 }}>
        <Button onClick={onClose} disabled={saving} color='inherit'>
          {t?.common?.cancel ?? 'Cancel'}
        </Button>
        <Button
          onClick={handleSubmit}
          variant='contained'
          color='success'
          disabled={saving}
          startIcon={saving ? <CircularProgress size={16} color='inherit' /> : <i className='ri-check-line' />}
        >
          {saving ? (t?.ppms?.complete?.completing ?? 'Completing...') : (t?.ppms?.complete?.button ?? 'Mark Complete')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default CompletePPMDialog
