'use client'

import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  CircularProgress,
  Autocomplete,
  Alert
} from '@mui/material'
import { useParams } from 'next/navigation'
import type { EquipmentDTO, CalibrationDTO } from '@/types/equipment'
import type { CreateCalibrationPayload } from '@/types/equipment'
import { createCalibrationAction } from '@/server/actions/equipmentActions'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { useEquipmentTranslations } from '@/hooks/useEquipmentTranslations'

interface CreateCalibrationFormProps {
  open: boolean
  onClose: () => void
  onSuccess: (cal: CalibrationDTO) => void
  preselectedEquipment?: EquipmentDTO
  ssrEquipment?: EquipmentDTO[]
}

const CreateCalibrationForm = ({
  open,
  onClose,
  onSuccess,
  preselectedEquipment,
  ssrEquipment = []
}: CreateCalibrationFormProps) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const t = useEquipmentTranslations()

  const [selectedEquipment, setSelectedEquipment] = useState<EquipmentDTO | null>(preselectedEquipment ?? null)
  const [calibrationDate, setCalibrationDate] = useState('')
  const [nextCalibrationDate, setNextCalibrationDate] = useState('')
  const [performedBy, setPerformedBy] = useState('')
  const [certificateNumber, setCertificateNumber] = useState('')
  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState('')

  useEffect(() => {
    if (open) {
      setSelectedEquipment(preselectedEquipment ?? null)
      setCalibrationDate('')
      setNextCalibrationDate('')
      setPerformedBy('')
      setCertificateNumber('')
      setNotes('')
      setErrors({})
      setServerError('')
    }
  }, [open, preselectedEquipment])

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}
    if (!selectedEquipment) newErrors.equipment = t?.validation?.equipmentRequired ?? 'Equipment is required'
    if (!calibrationDate) newErrors.calibrationDate = t?.validation?.dateRequired ?? 'Calibration date is required'
    if (!performedBy) newErrors.performedBy = t?.validation?.performedByRequired ?? 'Performed by is required'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async () => {
    if (!validate() || !selectedEquipment) return
    setSaving(true)
    setServerError('')

    const payload: CreateCalibrationPayload = {
      equipmentId: selectedEquipment.id,
      calibrationDate,
      nextCalibrationDate: nextCalibrationDate || undefined,
      performedBy,
      certificateNumber: certificateNumber || undefined,
      notes: notes || undefined
    }

    try {
      const result = await createCalibrationAction(payload)
      if (result.success && result.data) {
        onSuccess(result.data)
        onClose()
      } else {
        setServerError(result.error ?? 'Failed to create calibration')
      }
    } catch {
      setServerError(t?.common?.unexpectedError ?? 'An unexpected error occurred')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onClose={() => !saving && onClose()} fullWidth maxWidth='sm'>
      <DialogTitle sx={{ fontWeight: 700 }}>{t?.calibrations?.form?.addTitle ?? 'Create Calibration'}</DialogTitle>

      <DialogContent dividers sx={{ py: 3 }}>
        {serverError && (
          <Alert severity='error' sx={{ mb: 3, borderRadius: '10px' }}>
            {serverError}
          </Alert>
        )}

        <Grid container spacing={2.5}>
          {!preselectedEquipment && (
            <Grid size={{ xs: 12 }}>
              <Autocomplete
                size='small'
                options={ssrEquipment}
                getOptionLabel={opt => (isAr ? opt.nameAr : opt.name)}
                isOptionEqualToValue={(o, v) => o.id === v.id}
                value={selectedEquipment}
                onChange={(_, v) => {
                  setSelectedEquipment(v)
                  if (errors.equipment) setErrors(prev => ({ ...prev, equipment: '' }))
                }}
                renderInput={params => (
                  <TextField
                    {...params}
                    label={t?.calibrations?.form?.equipment ?? 'Equipment'}
                    error={!!errors.equipment}
                    helperText={errors.equipment}
                  />
                )}
              />
            </Grid>
          )}

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size='small'
              type='date'
              label={t?.calibrations?.form?.calibrationDate ?? 'Calibration Date'}
              value={calibrationDate}
              onChange={e => {
                setCalibrationDate(e.target.value)
                if (errors.calibrationDate) setErrors(prev => ({ ...prev, calibrationDate: '' }))
              }}
              slotProps={{ inputLabel: { shrink: true } }}
              error={!!errors.calibrationDate}
              helperText={errors.calibrationDate}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size='small'
              type='date'
              label={t?.calibrations?.form?.nextCalibrationDate ?? 'Next Calibration Date (Optional)'}
              value={nextCalibrationDate}
              onChange={e => setNextCalibrationDate(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              size='small'
              label={t?.calibrations?.form?.performedBy ?? 'Performed By'}
              value={performedBy}
              onChange={e => {
                setPerformedBy(e.target.value)
                if (errors.performedBy) setErrors(prev => ({ ...prev, performedBy: '' }))
              }}
              error={!!errors.performedBy}
              helperText={errors.performedBy}
              placeholder={isAr ? 'اسم المعايِر أو الجهة' : 'Calibrator name or organization'}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              size='small'
              label={t?.calibrations?.form?.certificateNumber ?? 'Certificate Number (Optional)'}
              value={certificateNumber}
              onChange={e => setCertificateNumber(e.target.value)}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              size='small'
              multiline
              rows={3}
              label={t?.calibrations?.form?.notes ?? 'Notes (Optional)'}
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
        <PermissionGate permission={PERMISSIONS.EQUIPMENT.CALIBRATION_MANAGE}>
          <Button
            onClick={handleSubmit}
            variant='contained'
            disabled={saving}
            startIcon={saving ? <CircularProgress size={16} color='inherit' /> : <i className='ri-add-line' />}
          >
            {saving ? (t?.common?.saving ?? 'Saving...') : (t?.common?.add ?? 'Create Calibration')}
          </Button>
        </PermissionGate>
      </DialogActions>
    </Dialog>
  )
}

export default CreateCalibrationForm
