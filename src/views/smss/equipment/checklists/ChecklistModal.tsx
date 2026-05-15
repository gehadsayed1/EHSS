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
  Typography,
  Box,
  IconButton,
  Autocomplete,
  FormControlLabel,
  Switch,
  Divider
} from '@mui/material'
import { useParams } from 'next/navigation'
import type { ChecklistDTO, EquipmentTypeDTO } from '@/types/equipment'
import type { CreateChecklistPayload } from '@/types/equipment'
import { createChecklistAction, updateChecklistAction } from '@/server/actions/equipmentActions'
import { useEquipmentTranslations } from '@/hooks/useEquipmentTranslations'
import axiosInstance from '@/libs/axios'

interface ChecklistModalProps {
  open: boolean
  editTarget: ChecklistDTO | null
  onClose: () => void
  onSuccess: (message: string) => void
}

interface ChecklistItemForm {
  id?: string
  text: string
  textAr: string
  displayOrder: number
  isRequired: boolean
}

const ChecklistModal = ({ open, editTarget, onClose, onSuccess }: ChecklistModalProps) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const t = useEquipmentTranslations()

  const [name, setName] = useState('')
  const [nameAr, setNameAr] = useState('')
  const [description, setDescription] = useState('')
  const [descriptionAr, setDescriptionAr] = useState('')
  const [selectedType, setSelectedType] = useState<EquipmentTypeDTO | null>(null)
  const [types, setTypes] = useState<EquipmentTypeDTO[]>([])
  const [items, setItems] = useState<ChecklistItemForm[]>([])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState('')

  // Load types for dropdown
  useEffect(() => {
    if (open) {
      axiosInstance
        .get('/Equipment/types')
        .then(r => setTypes(r.data ?? []))
        .catch(() => setTypes([]))
    }
  }, [open])

  useEffect(() => {
    if (open) {
      if (editTarget) {
        setName(editTarget.name)
        setNameAr(editTarget.nameAr)
        setDescription(editTarget.description ?? '')
        setDescriptionAr(editTarget.descriptionAr ?? '')
        setItems(
          editTarget.items.map(item => ({
            id: item.id,
            text: item.text,
            textAr: item.textAr,
            displayOrder: item.displayOrder,
            isRequired: item.isRequired
          }))
        )
      } else {
        setName('')
        setNameAr('')
        setDescription('')
        setDescriptionAr('')
        setItems([])
        setSelectedType(null)
      }
      setErrors({})
      setServerError('')
    }
  }, [open, editTarget])

  const addItem = () => {
    setItems(prev => [...prev, { text: '', textAr: '', displayOrder: prev.length + 1, isRequired: false }])
  }

  const removeItem = (index: number) => {
    setItems(prev => prev.filter((_, i) => i !== index).map((item, i) => ({ ...item, displayOrder: i + 1 })))
  }

  const updateItem = (index: number, field: keyof ChecklistItemForm, value: string | boolean | number) => {
    setItems(prev => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)))
  }

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}
    if (!name) newErrors.name = t?.validation?.nameRequired ?? 'Name (EN) is required'
    if (!nameAr) newErrors.nameAr = t?.validation?.nameArRequired ?? 'Name (AR) is required'
    if (!selectedType && !editTarget) newErrors.type = t?.validation?.typeRequired ?? 'Equipment type is required'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async () => {
    if (!validate()) return
    setSaving(true)
    setServerError('')

    const payload: CreateChecklistPayload = {
      equipmentTypeId: selectedType?.id ?? editTarget?.equipmentTypeId ?? '',
      name,
      nameAr,
      description: description || undefined,
      descriptionAr: descriptionAr || undefined,
      items: items.map(item => ({
        text: item.text,
        textAr: item.textAr,
        displayOrder: item.displayOrder,
        isRequired: item.isRequired
      }))
    }

    try {
      let result
      if (editTarget) {
        result = await updateChecklistAction(editTarget.id, { ...payload, id: editTarget.id })
        if (result.success) onSuccess(t?.checklists?.list?.snackbar?.updated ?? 'Checklist updated')
      } else {
        result = await createChecklistAction(payload)
        if (result.success) onSuccess(t?.checklists?.list?.snackbar?.created ?? 'Checklist created')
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

  return (
    <Dialog open={open} onClose={() => !saving && onClose()} fullWidth maxWidth='md'>
      <DialogTitle sx={{ fontWeight: 700 }}>
        {editTarget
          ? (t?.checklists?.form?.editTitle ?? 'Edit Checklist')
          : (t?.checklists?.form?.addTitle ?? 'Add Checklist')}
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
              label={t?.checklists?.form?.nameEn ?? 'Name (English)'}
              value={name}
              onChange={e => {
                setName(e.target.value)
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
              label={t?.checklists?.form?.nameAr ?? 'Name (Arabic)'}
              inputProps={{ dir: 'rtl' }}
              value={nameAr}
              onChange={e => {
                setNameAr(e.target.value)
                if (errors.nameAr) setErrors(p => ({ ...p, nameAr: '' }))
              }}
              error={!!errors.nameAr}
              helperText={errors.nameAr}
            />
          </Grid>

          {!editTarget && (
            <Grid size={{ xs: 12 }}>
              <Autocomplete
                size='small'
                options={types}
                getOptionLabel={opt => (isAr ? opt.nameAr : opt.name)}
                isOptionEqualToValue={(o, v) => o.id === v.id}
                value={selectedType}
                onChange={(_, v) => {
                  setSelectedType(v)
                  if (errors.type) setErrors(p => ({ ...p, type: '' }))
                }}
                renderInput={params => (
                  <TextField
                    {...params}
                    label={t?.checklists?.form?.equipmentType ?? 'Equipment Type'}
                    error={!!errors.type}
                    helperText={errors.type}
                  />
                )}
              />
            </Grid>
          )}

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size='small'
              multiline
              rows={2}
              label={t?.checklists?.form?.descriptionEn ?? 'Description (English)'}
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
              label={t?.checklists?.form?.descriptionAr ?? 'Description (Arabic)'}
              inputProps={{ dir: 'rtl' }}
              value={descriptionAr}
              onChange={e => setDescriptionAr(e.target.value)}
            />
          </Grid>

          {/* Checklist Items */}
          <Grid size={{ xs: 12 }}>
            <Divider sx={{ my: 1 }} />
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant='subtitle2' fontWeight={700}>
                {t?.checklists?.form?.addItem ?? 'Checklist Items'}
                <Typography component='span' variant='caption' color='text.secondary' sx={{ ml: 1 }}>
                  ({items.length})
                </Typography>
              </Typography>
              <Button
                size='small'
                variant='outlined'
                startIcon={<i className='ri-add-line' />}
                onClick={addItem}
                sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600 }}
              >
                {t?.checklists?.form?.addItem ?? 'Add Item'}
              </Button>
            </Box>

            {items.length === 0 ? (
              <Box
                sx={{ textAlign: 'center', py: 3, border: '1px dashed', borderColor: 'divider', borderRadius: '10px' }}
              >
                <Typography variant='body2' color='text.secondary'>
                  {t?.checklists?.form?.noItems ?? 'No items yet. Click "Add Item" to start.'}
                </Typography>
              </Box>
            ) : (
              items.map((item, index) => (
                <Box
                  key={index}
                  sx={{
                    display: 'flex',
                    gap: 1.5,
                    alignItems: 'flex-start',
                    mb: 1.5,
                    p: 1.5,
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: '10px',
                    bgcolor: 'action.hover'
                  }}
                >
                  <Typography variant='caption' color='text.secondary' sx={{ mt: 1, minWidth: 20, fontWeight: 700 }}>
                    {index + 1}.
                  </Typography>
                  <Grid container spacing={1.5} sx={{ flex: 1 }}>
                    <Grid size={{ xs: 12, sm: 5 }}>
                      <TextField
                        fullWidth
                        size='small'
                        placeholder={t?.checklists?.form?.itemTextEn ?? 'Item text (English)'}
                        value={item.text}
                        onChange={e => updateItem(index, 'text', e.target.value)}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 5 }}>
                      <TextField
                        fullWidth
                        size='small'
                        placeholder={t?.checklists?.form?.itemTextAr ?? 'Item text (Arabic)'}
                        inputProps={{ dir: 'rtl' }}
                        value={item.textAr}
                        onChange={e => updateItem(index, 'textAr', e.target.value)}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 2 }}>
                      <FormControlLabel
                        control={
                          <Switch
                            size='small'
                            checked={item.isRequired}
                            onChange={e => updateItem(index, 'isRequired', e.target.checked)}
                            color='error'
                          />
                        }
                        label={
                          <Typography variant='caption'>{t?.checklists?.form?.isRequired ?? 'Required'}</Typography>
                        }
                      />
                    </Grid>
                  </Grid>
                  <IconButton size='small' sx={{ color: 'error.main', mt: 0.5 }} onClick={() => removeItem(index)}>
                    <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                  </IconButton>
                </Box>
              ))
            )}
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
          disabled={saving}
          startIcon={saving ? <CircularProgress size={16} color='inherit' /> : undefined}
        >
          {saving ? (t?.common?.saving ?? 'Saving...') : (t?.common?.save ?? 'Save')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default ChecklistModal
