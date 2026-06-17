'use client'

import { useState, useEffect } from 'react'

import { useParams } from 'next/navigation'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  Typography,
  Box,
  CircularProgress,
  Autocomplete,
  FormControlLabel,
  Switch,
  Alert
} from '@mui/material'

import type { EquipmentTypeDTO, EquipmentDTO , CreateEquipmentPayload } from '@/types/equipment'

import { createEquipmentAction, updateEquipmentAction } from '@/server/actions/equipmentActions'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { useEquipmentTranslations } from '@/hooks/useEquipmentTranslations'

interface CreateEquipmentFormProps {
  open: boolean

  /** Passed by OpenDialogOnElementClick */
  setOpen?: (open: boolean) => void

  /** Passed when opened directly (e.g. from EquipmentDetail) */
  onClose?: () => void
  onSuccess: () => void
  ssrTypes: EquipmentTypeDTO[]
  ssrDepartments?: Array<{ id: string; name: string; nameAr?: string }>
  editTarget?: EquipmentDTO | null
}

const EMPTY_FORM: CreateEquipmentPayload = {
  name: '',
  nameAr: '',
  equipmentTypeId: '',
  departmentId: '',
  location: '',
  locationAr: '',
  manufacturer: '',
  model: '',
  serialNumber: '',
  inServiceDate: '',
  isUnderWarranty: false,
  notes: '',
  notesAr: ''
}

const CreateEquipmentForm = ({
  open,
  setOpen,
  onClose,
  onSuccess,
  ssrTypes,
  ssrDepartments = [],
  editTarget
}: CreateEquipmentFormProps) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const t = useEquipmentTranslations()

  // Works whether opened via OpenDialogOnElementClick (setOpen) or directly (onClose)
  const handleClose = () => {
    if (saving) return
    setOpen ? setOpen(false) : onClose?.()
  }

  const [form, setForm] = useState<CreateEquipmentPayload>(EMPTY_FORM)
  const [errors, setErrors] = useState<Partial<Record<keyof CreateEquipmentPayload, string>>>({})
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState('')

  useEffect(() => {
    if (open) {
      if (editTarget) {
        setForm({
          name: editTarget.name,
          nameAr: editTarget.nameAr,
          equipmentTypeId: editTarget.equipmentTypeId,
          departmentId: editTarget.departmentId,
          location: editTarget.location,
          locationAr: editTarget.locationAr,
          manufacturer: editTarget.manufacturer,
          model: editTarget.model,
          serialNumber: editTarget.serialNumber,
          inServiceDate: editTarget.inServiceDate,
          isUnderWarranty: editTarget.isUnderWarranty,
          notes: editTarget.notes ?? '',
          notesAr: editTarget.notesAr ?? ''
        })
      } else {
        setForm(EMPTY_FORM)
      }

      setErrors({})
      setServerError('')
    }
  }, [open, editTarget])

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof CreateEquipmentPayload, string>> = {}
    const v = t?.validation

    if (!form.name) newErrors.name = v?.nameRequired ?? 'Name (EN) is required'
    if (!form.nameAr) newErrors.nameAr = v?.nameArRequired ?? 'Name (AR) is required'
    if (!form.equipmentTypeId) newErrors.equipmentTypeId = v?.typeRequired ?? 'Equipment type is required'
    if (!form.departmentId) newErrors.departmentId = v?.departmentRequired ?? 'Department is required'
    if (!form.location) newErrors.location = v?.locationRequired ?? 'Location (EN) is required'
    if (!form.locationAr) newErrors.locationAr = v?.locationArRequired ?? 'Location (AR) is required'
    if (!form.manufacturer) newErrors.manufacturer = v?.manufacturerRequired ?? 'Manufacturer is required'
    if (!form.model) newErrors.model = v?.modelRequired ?? 'Model is required'
    if (!form.serialNumber) newErrors.serialNumber = v?.serialNumberRequired ?? 'Serial number is required'
    if (!form.inServiceDate) newErrors.inServiceDate = v?.inServiceDateRequired ?? 'In-service date is required'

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
        result = await updateEquipmentAction(editTarget.id, { ...form, id: editTarget.id })
      } else {
        result = await createEquipmentAction(form)
      }

      if (result.success) {
        onSuccess()
        handleClose()
      } else {
        setServerError(
          result.error ??
          (editTarget
            ? (t?.form?.errors?.updateFailed ?? 'Failed to update equipment')
            : (t?.form?.errors?.createFailed ?? 'Failed to create equipment'))
        )
      }
    } catch {
      setServerError(t?.form?.errors?.unexpectedError ?? 'An unexpected error occurred')
    } finally {
      setSaving(false)
    }
  }

  const field = (key: keyof CreateEquipmentPayload) => ({
    value: form[key] as string,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm(prev => ({ ...prev, [key]: e.target.value }))
      if (errors[key]) setErrors(prev => ({ ...prev, [key]: '' }))
    },
    error: !!errors[key],
    helperText: errors[key]
  })

  const selectedType = ssrTypes.find(t => t.id === form.equipmentTypeId) ?? null
  const selectedDept = ssrDepartments.find(d => d.id === form.departmentId) ?? null

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth='md'>
      <DialogTitle sx={{ fontWeight: 700 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: '10px',
              bgcolor: 'primary.lighter',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <i className='ri-tools-line' style={{ fontSize: 18, color: 'var(--mui-palette-primary-main)' }} />
          </Box>
          {editTarget
            ? (t?.form?.editTitle ?? 'Edit Equipment')
            : (t?.form?.createTitle ?? 'Create Equipment')}
        </Box>
      </DialogTitle>

      <DialogContent dividers sx={{ py: 3 }}>
        {serverError && (
          <Alert severity='error' sx={{ mb: 3, borderRadius: '10px' }}>
            {serverError}
          </Alert>
        )}

        <Grid container spacing={2.5}>
          {/* Identity Section */}
          <Grid size={{ xs: 12 }}>
            <Typography
              variant='subtitle2'
              fontWeight={700}
              color='text.secondary'
              sx={{ mb: 1.5, textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.72rem' }}
            >
              {t?.form?.sections?.identityTitle ?? 'Equipment Identity'}
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField fullWidth size='small' label={t?.form?.fields?.nameEn ?? 'Name (English)'} {...field('name')} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size='small'
              label={t?.form?.fields?.nameAr ?? 'Name (Arabic)'}
              inputProps={{ dir: 'rtl' }}
              {...field('nameAr')}
            />
          </Grid>

          {/* Classification Section */}
          <Grid size={{ xs: 12 }}>
            <Typography
              variant='subtitle2'
              fontWeight={700}
              color='text.secondary'
              sx={{ mb: 1.5, mt: 1, textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.72rem' }}
            >
              {t?.form?.sections?.classificationTitle ?? 'Classification'}
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <Autocomplete
              size='small'
              options={ssrTypes}
              getOptionLabel={opt => (isAr ? opt.nameAr : opt.name)}
              isOptionEqualToValue={(o, v) => o.id === v.id}
              value={selectedType}
              onChange={(_, v) => {
                setForm(prev => ({ ...prev, equipmentTypeId: v?.id ?? '' }))
                if (errors.equipmentTypeId) setErrors(prev => ({ ...prev, equipmentTypeId: '' }))
              }}
              renderOption={(props, opt) => (
                <li {...props} key={opt.id}>
                  {isAr ? opt.nameAr : opt.name}
                </li>
              )}
              renderInput={params => (
                <TextField
                  {...params}
                  label={t?.form?.fields?.equipmentType ?? 'Equipment Type'}
                  error={!!errors.equipmentTypeId}
                  helperText={errors.equipmentTypeId}
                />
              )}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <Autocomplete
              size='small'
              options={ssrDepartments}
              getOptionLabel={opt => (isAr ? (opt.nameAr ?? opt.name) : opt.name)}
              isOptionEqualToValue={(o, v) => o.id === v.id}
              value={selectedDept}
              onChange={(_, v) => {
                setForm(prev => ({ ...prev, departmentId: v?.id ?? '' }))
                if (errors.departmentId) setErrors(prev => ({ ...prev, departmentId: '' }))
              }}
              renderOption={(props, opt) => (
                <li {...props} key={opt.id}>
                  {isAr ? (opt.nameAr ?? opt.name) : opt.name}
                </li>
              )}
              renderInput={params => (
                <TextField
                  {...params}
                  label={t?.form?.fields?.department ?? 'Department'}
                  error={!!errors.departmentId}
                  helperText={errors.departmentId}
                />
              )}
            />
          </Grid>

          {/* Technical Details */}
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              fullWidth
              size='small'
              label={t?.form?.fields?.manufacturer ?? 'Manufacturer'}
              {...field('manufacturer')}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField fullWidth size='small' label={t?.form?.fields?.model ?? 'Model'} {...field('model')} />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              fullWidth
              size='small'
              label={t?.form?.fields?.serialNumber ?? 'Serial Number'}
              {...field('serialNumber')}
            />
          </Grid>

          {/* Location Section */}
          <Grid size={{ xs: 12 }}>
            <Typography
              variant='subtitle2'
              fontWeight={700}
              color='text.secondary'
              sx={{ mb: 1.5, mt: 1, textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.72rem' }}
            >
              {t?.form?.sections?.locationTitle ?? 'Location'}
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size='small'
              label={t?.form?.fields?.locationEn ?? 'Location (English)'}
              {...field('location')}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size='small'
              label={t?.form?.fields?.locationAr ?? 'Location (Arabic)'}
              inputProps={{ dir: 'rtl' }}
              {...field('locationAr')}
            />
          </Grid>

          {/* Maintenance Section */}
          <Grid size={{ xs: 12 }}>
            <Typography
              variant='subtitle2'
              fontWeight={700}
              color='text.secondary'
              sx={{ mb: 1.5, mt: 1, textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.72rem' }}
            >
              {t?.form?.sections?.maintenanceTitle ?? 'Maintenance & Warranty'}
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size='small'
              type='date'
              label={t?.form?.fields?.inServiceDate ?? 'In-Service Date'}
              slotProps={{ inputLabel: { shrink: true } }}
              {...field('inServiceDate')}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={form.isUnderWarranty}
                  onChange={e => setForm(prev => ({ ...prev, isUnderWarranty: e.target.checked }))}
                  color='primary'
                />
              }
              label={t?.form?.fields?.isUnderWarranty ?? 'Under Warranty'}
            />
          </Grid>

          {/* Notes */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size='small'
              multiline
              rows={3}
              label={t?.form?.fields?.notesEn ?? 'Notes (English)'}
              value={form.notes ?? ''}
              onChange={e => setForm(prev => ({ ...prev, notes: e.target.value }))}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size='small'
              multiline
              rows={3}
              label={t?.form?.fields?.notesAr ?? 'Notes (Arabic)'}
              inputProps={{ dir: 'rtl' }}
              value={form.notesAr ?? ''}
              onChange={e => setForm(prev => ({ ...prev, notesAr: e.target.value }))}
            />
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 3, gap: 1 }}>
        <Button onClick={handleClose} disabled={saving} color='inherit'>
          {t?.form?.actions?.cancel ?? 'Cancel'}
        </Button>
        <PermissionGate permission={editTarget ? PERMISSIONS.EQUIPMENT.EDIT : PERMISSIONS.EQUIPMENT.CREATE}>
          <Button
            onClick={handleSubmit}
            variant='contained'
            disabled={saving}
            startIcon={saving ? <CircularProgress size={16} color='inherit' /> : editTarget ? undefined : <i className='ri-add-line' />}
          >
            {saving
              ? (editTarget
                ? (t?.form?.actions?.updating ?? 'Updating...')
                : (t?.form?.actions?.creating ?? 'Creating...'))
              : (editTarget
                ? (t?.form?.actions?.update ?? 'Update Equipment')
                : (t?.form?.actions?.create ?? 'Create Equipment'))}
          </Button>
        </PermissionGate>
      </DialogActions>
    </Dialog>
  )
}

export default CreateEquipmentForm
