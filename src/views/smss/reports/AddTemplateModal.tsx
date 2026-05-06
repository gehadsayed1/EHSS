'use client'

/**
 * Add / Edit Template Modal.
 *
 * Handles both create and update flows.
 * Uses Server Actions for mutations — never direct axios.
 */

import { useEffect, useState } from 'react'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Alert from '@mui/material/Alert'
import Switch from '@mui/material/Switch'
import FormControlLabel from '@mui/material/FormControlLabel'
import { createTemplateAction, updateTemplateAction } from '@/server/actions/reportActions'
import type { ReportTemplate } from '@/types/reports'
import { useReportsTranslations } from '@/hooks/useReportsTranslations'

interface Props {
  open: boolean
  template: ReportTemplate | null
  onClose: () => void
  onSuccess: () => void
}

const COMMON_PARAMS = ['StartDate', 'EndDate', 'DepartmentId', 'LocationId']

const AddTemplateModal = ({ open, template, onClose, onSuccess }: Props) => {
  const isEdit = !!template
  const t = useReportsTranslations()

  const [name, setName] = useState('')
  const [nameAr, setNameAr] = useState('')
  const [description, setDescription] = useState('')
  const [descriptionAr, setDescriptionAr] = useState('')
  const [type, setType] = useState<number>(0)
  const [isActive, setIsActive] = useState(true)
  const [requiredParameters, setRequiredParameters] = useState<string[]>([])
  const [newParam, setNewParam] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      if (template) {
        setName(template.name)
        setNameAr(template.nameAr)
        setDescription(template.description ?? '')
        setDescriptionAr(template.descriptionAr ?? '')
        setType(template.type)
        setIsActive(template.isActive)
        setRequiredParameters(template.requiredParameters ?? [])
      } else {
        setName('')
        setNameAr('')
        setDescription('')
        setDescriptionAr('')
        setType(0)
        setIsActive(true)
        setRequiredParameters([])
      }
      setError(null)
    }
  }, [open, template])

  const addParam = (param: string) => {
    const trimmed = param.trim()
    if (trimmed && !requiredParameters.includes(trimmed)) {
      setRequiredParameters(prev => [...prev, trimmed])
    }
    setNewParam('')
  }

  const removeParam = (param: string) => {
    setRequiredParameters(prev => prev.filter(p => p !== param))
  }

  const handleSave = async () => {
    if (!name.trim()) {
      setError(t?.templates?.form?.nameEn ? `${t.templates.form.nameEn} is required` : 'Name is required')
      return
    }
    setSaving(true)
    setError(null)

    const payload = { type, name, nameAr, description, descriptionAr, requiredParameters, isActive }

    const result = isEdit
      ? await updateTemplateAction(template!.id, { ...payload, id: template!.id })
      : await createTemplateAction(payload)

    if (result.success) {
      onSuccess()
    } else {
      setError(result.error ?? t?.common?.saveFailed ?? 'Failed to save template')
    }
    setSaving(false)
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth PaperProps={{ sx: { borderRadius: '14px' } }}>
      <DialogTitle sx={{ fontWeight: 700 }}>
        {isEdit ? (t?.templates?.form?.editTitle ?? 'Edit Template') : (t?.templates?.form?.addTitle ?? 'New Template')}
      </DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={2} sx={{ pt: 1 }}>
          {error && (
            <Grid size={{ xs: 12 }}>
              <Alert severity='error'>{error}</Alert>
            </Grid>
          )}
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              label={t?.templates?.form?.nameEn ?? 'Name (EN)'}
              value={name}
              onChange={e => setName(e.target.value)}
              size='small'
              required
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              label={t?.templates?.form?.nameAr ?? 'Name (AR)'}
              value={nameAr}
              onChange={e => setNameAr(e.target.value)}
              size='small'
              inputProps={{ dir: 'rtl' }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              label={t?.templates?.form?.descriptionEn ?? 'Description (EN)'}
              value={description}
              onChange={e => setDescription(e.target.value)}
              size='small'
              multiline
              rows={2}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              label={t?.templates?.form?.descriptionAr ?? 'Description (AR)'}
              value={descriptionAr}
              onChange={e => setDescriptionAr(e.target.value)}
              size='small'
              multiline
              rows={2}
              inputProps={{ dir: 'rtl' }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              label={t?.templates?.form?.reportType ?? 'Report Type (number)'}
              type='number'
              value={type}
              onChange={e => setType(Number(e.target.value))}
              size='small'
            />
          </Grid>
          {isEdit && (
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControlLabel
                control={<Switch checked={isActive} onChange={e => setIsActive(e.target.checked)} color='success' />}
                label={t?.templates?.form?.isActive ?? 'Active'}
              />
            </Grid>
          )}

          {/* Required Parameters Builder */}
          <Grid size={{ xs: 12 }}>
            <Typography variant='body2' fontWeight={600} sx={{ mb: 1 }}>
              {t?.templates?.form?.parametersTitle ?? 'Required Parameters'}
            </Typography>
            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 1 }}>
              {COMMON_PARAMS.map(p => (
                <Chip
                  key={p}
                  label={p}
                  size='small'
                  variant={requiredParameters.includes(p) ? 'filled' : 'outlined'}
                  color={requiredParameters.includes(p) ? 'primary' : 'default'}
                  onClick={() => (requiredParameters.includes(p) ? removeParam(p) : addParam(p))}
                  sx={{ cursor: 'pointer', fontSize: '0.7rem' }}
                />
              ))}
            </Box>
            <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
              <TextField
                size='small'
                placeholder={t?.templates?.form?.customParamPlaceholder ?? 'Custom parameter name'}
                value={newParam}
                onChange={e => setNewParam(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addParam(newParam)
                  }
                }}
                sx={{ flex: 1 }}
              />
              <Button
                variant='outlined'
                size='small'
                onClick={() => addParam(newParam)}
                sx={{ borderRadius: '6px', textTransform: 'none' }}
              >
                {t?.templates?.form?.addParam ?? 'Add'}
              </Button>
            </Box>
            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
              {requiredParameters.map(p => (
                <Chip key={p} label={p} size='small' onDelete={() => removeParam(p)} sx={{ fontSize: '0.7rem' }} />
              ))}
            </Box>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} sx={{ textTransform: 'none', borderRadius: '6px' }}>
          {t?.common?.cancel ?? 'Cancel'}
        </Button>
        <Button
          variant='contained'
          onClick={handleSave}
          disabled={saving}
          startIcon={saving ? <CircularProgress size={16} color='inherit' /> : undefined}
          sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px' }}
        >
          {saving
            ? (t?.common?.saving ?? 'Saving…')
            : isEdit
              ? (t?.common?.update ?? 'Update')
              : (t?.common?.create ?? 'Create')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default AddTemplateModal
