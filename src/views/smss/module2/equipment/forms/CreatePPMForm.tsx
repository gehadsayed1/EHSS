'use client'

import { useState, useEffect, useCallback } from 'react'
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
import type { EquipmentDTO, PPMDTO } from '@/types/equipment'
import { PPMType } from '@/types/equipment'
import type { CreatePPMPayload } from '@/types/equipment'
import { createPPMAction } from '@/server/actions/equipmentActions'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { useEquipmentTranslations } from '@/hooks/useEquipmentTranslations'

interface CreatePPMFormProps {
  open: boolean
  onClose: () => void
  onSuccess: (ppm: PPMDTO) => void
  preselectedEquipment?: EquipmentDTO
  ssrEquipment?: EquipmentDTO[]
  ssrUsers?: Array<{ id: string; name: string; nameAr: string }>
}

const CreatePPMForm = ({
  open,
  onClose,
  onSuccess,
  preselectedEquipment,
  ssrEquipment = [],
  ssrUsers = []
}: CreatePPMFormProps) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const t = useEquipmentTranslations()

  const [selectedEquipment, setSelectedEquipment] = useState<EquipmentDTO | null>(preselectedEquipment ?? null)
  const [selectedUser, setSelectedUser] = useState<{ id: string; name: string; nameAr: string } | null>(null)
  const [ppmType, setPpmType] = useState<PPMType>(PPMType.PREVENTIVE)
  const [scheduledDate, setScheduledDate] = useState('')
  const [description, setDescription] = useState('')
  const [descriptionAr, setDescriptionAr] = useState('')
  const [partsReplaced, setPartsReplaced] = useState('')
  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState('')

  const PPM_TYPE_OPTIONS = [
    { value: PPMType.PREVENTIVE, label: t?.ppms?.types?.preventive ?? 'Preventive' },
    { value: PPMType.CORRECTIVE, label: t?.ppms?.types?.corrective ?? 'Corrective' }
  ]

  useEffect(() => {
    if (open) {
      setSelectedEquipment(preselectedEquipment ?? null)
      setSelectedUser(null)
      setPpmType(PPMType.PREVENTIVE)
      setScheduledDate('')
      setDescription('')
      setDescriptionAr('')
      setPartsReplaced('')
      setNotes('')
      setErrors({})
      setServerError('')
    }
  }, [open, preselectedEquipment])

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}
    if (!selectedEquipment) newErrors.equipment = t?.validation?.equipmentRequired ?? 'Equipment is required'
    if (!scheduledDate) newErrors.scheduledDate = t?.validation?.dateRequired ?? 'Scheduled date is required'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async () => {
    if (!validate() || !selectedEquipment) return
    setSaving(true)
    setServerError('')

    const payload: CreatePPMPayload = {
      equipmentId: selectedEquipment.id,
      type: ppmType,
      scheduledDate,
      performedById: selectedUser?.id,
      description: description || undefined,
      descriptionAr: descriptionAr || undefined,
      partsReplaced: partsReplaced || undefined,
      notes: notes || undefined
    }

    try {
      const result = await createPPMAction(payload)
      if (result.success && result.data) {
        onSuccess(result.data)
        onClose()
      } else {
        setServerError(result.error ?? 'Failed to create PPM')
      }
    } catch {
      setServerError(t?.common?.unexpectedError ?? 'An unexpected error occurred')
    } finally {
      setSaving(false)
    }
  }

  const getPerformedByLabel = useCallback(
    (opt: { id: string; name: string; nameAr: string }) => (isAr ? opt.nameAr : opt.name),
    [isAr]
  )

  const selectedTypeOption = PPM_TYPE_OPTIONS.find(o => o.value === ppmType) ?? PPM_TYPE_OPTIONS[0]

  return (
    <Dialog open={open} onClose={() => !saving && onClose()} fullWidth maxWidth='sm'>
      <DialogTitle sx={{ fontWeight: 700 }}>{t?.ppms?.form?.addTitle ?? 'Create PPM'}</DialogTitle>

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
                renderOption={(props, opt) => (
                  <li {...props} key={opt.id}>
                    {isAr ? opt.nameAr : opt.name}
                  </li>
                )}
                renderInput={params => (
                  <TextField
                    {...params}
                    label={t?.ppms?.form?.equipment ?? 'Equipment'}
                    error={!!errors.equipment}
                    helperText={errors.equipment}
                  />
                )}
              />
            </Grid>
          )}

          <Grid size={{ xs: 12, sm: 6 }}>
            <Autocomplete
              size='small'
              options={PPM_TYPE_OPTIONS}
              getOptionLabel={o => o.label}
              isOptionEqualToValue={(o, v) => o.value === v.value}
              value={selectedTypeOption}
              onChange={(_, v) => setPpmType(v?.value ?? PPMType.PREVENTIVE)}
              disableClearable
              renderInput={params => <TextField {...params} label={t?.ppms?.form?.type ?? 'PPM Type'} />}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size='small'
              type='date'
              label={t?.ppms?.form?.scheduledDate ?? 'Scheduled Date'}
              value={scheduledDate}
              onChange={e => {
                setScheduledDate(e.target.value)
                if (errors.scheduledDate) setErrors(prev => ({ ...prev, scheduledDate: '' }))
              }}
              slotProps={{ inputLabel: { shrink: true } }}
              error={!!errors.scheduledDate}
              helperText={errors.scheduledDate}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <Autocomplete
              size='small'
              options={ssrUsers}
              getOptionKey={opt => opt.id}
              getOptionLabel={getPerformedByLabel}
              isOptionEqualToValue={(o, v) => o.id === v.id}
              value={selectedUser}
              onChange={(_, v) => setSelectedUser(v)}
              renderInput={params => (
                <TextField {...params} label={t?.ppms?.form?.performedBy ?? 'Assigned To (Optional)'} />
              )}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size='small'
              multiline
              rows={2}
              label={t?.ppms?.form?.descriptionEn ?? 'Description (English)'}
              value={description}
              onChange={e => setDescription(e.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size='small'
              multiline
              rows={2}
              label={t?.ppms?.form?.descriptionAr ?? 'Description (Arabic)'}
              inputProps={{ dir: 'rtl' }}
              value={descriptionAr}
              onChange={e => setDescriptionAr(e.target.value)}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              size='small'
              label={t?.ppms?.form?.partsReplaced ?? 'Parts to Replace (Optional)'}
              value={partsReplaced}
              onChange={e => setPartsReplaced(e.target.value)}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              size='small'
              multiline
              rows={2}
              label={t?.ppms?.form?.notes ?? 'Notes (Optional)'}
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
        <PermissionGate permission={PERMISSIONS.EQUIPMENT.PPM_MANAGE}>
          <Button
            onClick={handleSubmit}
            variant='contained'
            disabled={saving}
            startIcon={saving ? <CircularProgress size={16} color='inherit' /> : <i className='ri-add-line' />}
          >
            {saving ? (t?.common?.saving ?? 'Saving...') : (t?.common?.add ?? 'Create PPM')}
          </Button>
        </PermissionGate>
      </DialogActions>
    </Dialog>
  )
}

export default CreatePPMForm
