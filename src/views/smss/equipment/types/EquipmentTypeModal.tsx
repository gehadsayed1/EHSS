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
  Alert,
  FormControlLabel,
  Switch,
  Typography
} from '@mui/material'
import { useParams } from 'next/navigation'
import type { EquipmentTypeDTO } from '@/types/equipment'
import type { CreateEquipmentTypePayload, UpdateEquipmentTypePayload } from '@/types/equipment'
import { createEquipmentTypeAction, updateEquipmentTypeAction } from '@/server/actions/equipmentActions'
import { useEquipmentTranslations } from '@/hooks/useEquipmentTranslations'

interface EquipmentTypeModalProps {
  open: boolean
  editTarget: EquipmentTypeDTO | null
  onClose: () => void
  onSuccess: (message: string) => void
}

const EMPTY_FORM: CreateEquipmentTypePayload = {
  name: '',
  nameAr: '',
  description: '',
  descriptionAr: '',
  ppmCycleDays: 90,
  calibrationCycleDays: 365,
  requiresInspection: false,
  inspectionCycleDays: 30,
  displayOrder: 0
}

const EquipmentTypeModal = ({ open, editTarget, onClose, onSuccess }: EquipmentTypeModalProps) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const t = useEquipmentTranslations()

  const [form, setForm] = useState<CreateEquipmentTypePayload & { isActive?: boolean }>(EMPTY_FORM)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState('')

  useEffect(() => {
    if (open) {
      if (editTarget) {
        setForm({
          name: editTarget.name,
          nameAr: editTarget.nameAr,
          description: editTarget.description ?? '',
          descriptionAr: editTarget.descriptionAr ?? '',
          ppmCycleDays: editTarget.ppmCycleDays,
          calibrationCycleDays: editTarget.calibrationCycleDays,
          requiresInspection: editTarget.requiresInspection,
          inspectionCycleDays: editTarget.inspectionCycleDays,
          displayOrder: editTarget.displayOrder,
          isActive: editTarget.isActive
        })
      } else {
        setForm(EMPTY_FORM)
      }
      setErrors({})
      setServerError('')
    }
  }, [open, editTarget])

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}
    if (!form.name) newErrors.name = t?.validation?.nameRequired ?? 'Name (EN) is required'
    if (!form.nameAr) newErrors.nameAr = t?.validation?.nameArRequired ?? 'Name (AR) is required'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async () => {
    if (!validate()) return
    setSaving(true)
    setServerError('')

    try {
      let result
      if (editTarget) {
        const payload: UpdateEquipmentTypePayload = {
          id: editTarget.id,
          name: form.name,
          nameAr: form.nameAr,
          description: form.description,
          descriptionAr: form.descriptionAr,
          ppmCycleDays: form.ppmCycleDays,
          calibrationCycleDays: form.calibrationCycleDays,
          requiresInspection: form.requiresInspection,
          inspectionCycleDays: form.inspectionCycleDays,
          displayOrder: form.displayOrder,
          isActive: form.isActive ?? true
        }
        result = await updateEquipmentTypeAction(editTarget.id, payload)
        if (result.success) onSuccess(t?.types?.list?.snackbar?.updated ?? 'Type updated successfully')
      } else {
        result = await createEquipmentTypeAction(form)
        if (result.success) onSuccess(t?.types?.list?.snackbar?.created ?? 'Type created successfully')
      }

      if (!result.success) {
        setServerError(result.error ?? 'Operation failed')
        return
      }
      onClose()
    } catch {
      setServerError(t?.common?.unexpectedError ?? 'An unexpected error occurred')
    } finally {
      setSaving(false)
    }
  }

  const numField = (key: keyof typeof form) => ({
    value: form[key] as number,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm(prev => ({ ...prev, [key]: Number(e.target.value) }))
  })

  return (
    <Dialog open={open} onClose={() => !saving && onClose()} fullWidth maxWidth='sm'>
      <DialogTitle sx={{ fontWeight: 700 }}>
        {editTarget
          ? (t?.types?.form?.editTitle ?? 'Edit Equipment Type')
          : (t?.types?.form?.addTitle ?? 'Add Equipment Type')}
      </DialogTitle>

      <DialogContent dividers sx={{ py: 3 }}>
        {serverError && (
          <Alert severity='error' sx={{ mb: 3, borderRadius: '10px' }}>
            {serverError}
          </Alert>
        )}

        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size='small'
              label={t?.types?.form?.nameEn ?? 'Name (English)'}
              value={form.name}
              onChange={e => {
                setForm(p => ({ ...p, name: e.target.value }))
                if (errors.name) setErrors(p => ({ ...p, name: '' }))
              }}
              error={!!errors.name}
              helperText={errors.name}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size='small'
              label={t?.types?.form?.nameAr ?? 'Name (Arabic)'}
              inputProps={{ dir: 'rtl' }}
              value={form.nameAr}
              onChange={e => {
                setForm(p => ({ ...p, nameAr: e.target.value }))
                if (errors.nameAr) setErrors(p => ({ ...p, nameAr: '' }))
              }}
              error={!!errors.nameAr}
              helperText={errors.nameAr}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size='small'
              multiline
              rows={2}
              label={t?.types?.form?.descriptionEn ?? 'Description (English)'}
              value={form.description ?? ''}
              onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size='small'
              multiline
              rows={2}
              label={t?.types?.form?.descriptionAr ?? 'Description (Arabic)'}
              inputProps={{ dir: 'rtl' }}
              value={form.descriptionAr ?? ''}
              onChange={e => setForm(p => ({ ...p, descriptionAr: e.target.value }))}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <Typography
              variant='caption'
              fontWeight={700}
              color='text.secondary'
              sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}
            >
              {isAr ? 'دورات الصيانة' : 'Maintenance Cycles'}
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              fullWidth
              size='small'
              type='number'
              label={t?.types?.form?.ppmCycleDays ?? 'PPM Cycle (days)'}
              {...numField('ppmCycleDays')}
              slotProps={{ htmlInput: { min: 1 } }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              fullWidth
              size='small'
              type='number'
              label={t?.types?.form?.calibrationCycleDays ?? 'Calibration Cycle (days)'}
              {...numField('calibrationCycleDays')}
              slotProps={{ htmlInput: { min: 1 } }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              fullWidth
              size='small'
              type='number'
              label={t?.types?.form?.displayOrder ?? 'Display Order'}
              {...numField('displayOrder')}
              slotProps={{ htmlInput: { min: 0 } }}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={form.requiresInspection}
                  onChange={e => setForm(p => ({ ...p, requiresInspection: e.target.checked }))}
                  color='primary'
                />
              }
              label={t?.types?.form?.requiresInspection ?? 'Requires Inspection'}
            />
          </Grid>

          {form.requiresInspection && (
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size='small'
                type='number'
                label={t?.types?.form?.inspectionCycleDays ?? 'Inspection Cycle (days)'}
                {...numField('inspectionCycleDays')}
                slotProps={{ htmlInput: { min: 1 } }}
              />
            </Grid>
          )}

          {editTarget && (
            <Grid size={{ xs: 12 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={form.isActive ?? true}
                    onChange={e => setForm(p => ({ ...p, isActive: e.target.checked }))}
                    color='success'
                  />
                }
                label={t?.types?.form?.isActive ?? 'Active'}
              />
            </Grid>
          )}
        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 3, gap: 1 }}>
        <Button onClick={onClose} disabled={saving} color='inherit'>
          {t?.common?.cancel ?? 'Cancel'}
        </Button>
        <Button
          onClick={handleSubmit}
          variant='contained'
          disabled={saving}
          startIcon={saving ? <CircularProgress size={16} color='inherit' /> : undefined}
        >
          {saving ? (t?.common?.saving ?? 'Saving...') : (t?.common?.save ?? 'Save')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default EquipmentTypeModal
