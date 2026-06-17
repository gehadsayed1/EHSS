'use client'

/**
 * CaseTypeModal — create / edit an Environmental Case Type.
 * Translations: useEnvironmentalTranslations → t.caseTypes.form / t.common
 * Grid: MUI v6 size={{ xs, sm }}
 */

import { useEffect, useState } from 'react'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  Box,
  Typography,
  CircularProgress,
  Switch,
  FormControlLabel,
  Divider
} from '@mui/material'

import { useEnvironmentalTranslations } from '@/hooks/useEnvironmentalTranslations'
import { createCaseTypeAction, updateCaseTypeAction } from '@/server/actions/environmentalCaseTypeActions'
import type { CaseTypeDetailType } from '@/services/operations-safety-services/environmental'

// ── Shared field style ────────────────────────────────────────────────────────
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

// ── Section header ────────────────────────────────────────────────────────────
const SectionHeader = ({
  icon,
  color,
  title,
  subtitle
}: {
  icon: string
  color: string
  title: string
  subtitle: string
}) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 2,
      mb: 2,
      pb: 2,
      borderBottom: '1.5px solid',
      borderColor: 'divider'
    }}
  >
    <Box
      sx={{
        width: 40,
        height: 40,
        borderRadius: '14px',
        background: `linear-gradient(135deg, var(--mui-palette-${color}-light), var(--mui-palette-${color}-dark))`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: `0 4px 12px rgba(var(--mui-palette-${color}-mainChannel) / 0.35)`
      }}
    >
      <i className={icon} style={{ fontSize: 18, color: 'white' }} />
    </Box>
    <Box>
      <Typography variant='h6' fontWeight={700} color='text.primary' sx={{ lineHeight: 1.2 }}>
        {title}
      </Typography>
      <Typography variant='body2' color='text.secondary' sx={{ mt: 0.25 }}>
        {subtitle}
      </Typography>
    </Box>
  </Box>
)

// ── Types ─────────────────────────────────────────────────────────────────────
type Props = {
  open: boolean
  item: CaseTypeDetailType | null
  onClose: () => void
  onSuccess: () => void
}

const emptyForm = { name: '', nameAr: '', description: '', descriptionAr: '', displayOrder: 0, isActive: true }

// ── Component ─────────────────────────────────────────────────────────────────
const CaseTypeModal = ({ open, item, onClose, onSuccess }: Props) => {
  const t = useEnvironmentalTranslations()
  const f = t?.caseTypes?.form
  const val = t?.validation
  const isEdit = !!item

  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!open) return

    if (item) {
      setForm({
        name: item.name,
        nameAr: item.nameAr,
        description: item.description ?? '',
        descriptionAr: item.descriptionAr ?? '',
        displayOrder: 0,
        isActive: item.isActive
      })
    } else {
      setForm(emptyForm)
    }

    setErrors({})
  }, [open, item])

  const validate = () => {
    const e: Record<string, string> = {}

    if (!form.name.trim()) e.name = val?.nameRequired ?? 'Name (EN) is required'
    if (!form.nameAr.trim()) e.nameAr = val?.nameArRequired ?? 'Name (AR) is required'
    setErrors(e)
    
return Object.keys(e).length === 0
  }

  const handleSave = async () => {
    if (!validate()) return
    setSaving(true)

    const result = isEdit
      ? await updateCaseTypeAction(item!.id, {
          id: Number(item!.id),
          name: form.name.trim(),
          nameAr: form.nameAr.trim(),
          description: form.description.trim() || undefined,
          descriptionAr: form.descriptionAr.trim() || undefined,
          displayOrder: form.displayOrder,
          isActive: form.isActive
        })
      : await createCaseTypeAction({
          name: form.name.trim(),
          nameAr: form.nameAr.trim(),
          description: form.description.trim() || undefined,
          descriptionAr: form.descriptionAr.trim() || undefined,
          displayOrder: form.displayOrder
        })

    setSaving(false)

    if (result.success) {
      onSuccess()
      onClose()
    } else {
      setErrors({ _global: result.error ?? t?.common?.unexpectedError ?? 'Failed to save' })
    }
  }

  return (
    <Dialog
      open={open}
      onClose={saving ? undefined : onClose}
      maxWidth='sm'
      fullWidth
      slotProps={{ paper: { sx: { borderRadius: '20px', boxShadow: '0 24px 64px rgba(0,0,0,0.12)' } } }}
    >
      {/* ── Title ── */}
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          py: 2,
          px: 3,
          borderBottom: '1px solid',
          borderColor: 'divider',
          borderLeft: '4px solid',
          borderLeftColor: 'primary.main'
        }}
      >
        <i className='ri-price-tag-3-line' style={{ fontSize: 20, color: 'var(--mui-palette-primary-main)' }} />
        <Typography variant='h6' fontWeight={700} component='span'>
          {isEdit ? (f?.editTitle ?? 'Edit Case Type') : (f?.addTitle ?? 'Add Case Type')}
        </Typography>
      </DialogTitle>

      {/* ── Content ── */}
      <DialogContent sx={{ px: 3, py: 3 }}>
        {/* Step heading */}
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Box
            sx={{
              width: 52,
              height: 52,
              borderRadius: '16px',
              background: 'linear-gradient(135deg, var(--mui-palette-primary-light), var(--mui-palette-primary-dark))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 1.5,
              boxShadow: '0 8px 24px rgba(var(--mui-palette-primary-mainChannel) / 0.35)'
            }}
          >
            <i className='ri-price-tag-3-line' style={{ fontSize: 24, color: 'white' }} />
          </Box>
          <Typography variant='h5' fontWeight={700} color='text.primary'>
            {isEdit ? (f?.editTitle ?? 'Edit Case Type') : (f?.addTitle ?? 'Add Case Type')}
          </Typography>
          <Typography variant='body1' color='text.secondary' sx={{ mt: 0.5 }}>
            {f?.subtitle ?? 'Fill in the case type details in both languages'}
          </Typography>
        </Box>

        {errors._global && (
          <Box
            sx={{
              mb: 2,
              p: 1.5,
              borderRadius: '10px',
              bgcolor: 'error.lighter',
              border: '1px solid',
              borderColor: 'error.light'
            }}
          >
            <Typography variant='body2' color='error.main'>
              {errors._global}
            </Typography>
          </Box>
        )}

        {/* ── Identity section ── */}
        <Box sx={{ mb: 3 }}>
          <SectionHeader
            icon='ri-information-line'
            color='primary'
            title={f?.identitySection ?? 'Identity'}
            subtitle={f?.identitySectionSubtitle ?? 'Case type name in English and Arabic'}
          />
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size='small'
                label={f?.name ?? 'Name (EN)'}
                value={form.name}
                onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                error={!!errors.name}
                helperText={errors.name}
                sx={fieldSx}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size='small'
                label={f?.nameAr ?? 'Name (AR)'}
                value={form.nameAr}
                onChange={e => setForm(p => ({ ...p, nameAr: e.target.value }))}
                error={!!errors.nameAr}
                helperText={errors.nameAr}
                slotProps={{ htmlInput: { dir: 'rtl' } }}
                sx={fieldSx}
              />
            </Grid>
            {isEdit && (
              <Grid size={{ xs: 12 }} sx={{ display: 'flex', alignItems: 'center' }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={form.isActive}
                      onChange={e => setForm(p => ({ ...p, isActive: e.target.checked }))}
                      color='success'
                    />
                  }
                  label={
                    <Typography variant='body2' fontWeight={600}>
                      {form.isActive ? (t?.common?.active ?? 'Active') : (t?.common?.inactive ?? 'Inactive')}
                    </Typography>
                  }
                />
              </Grid>
            )}
          </Grid>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* ── Description section ── */}
        <Box>
          <SectionHeader
            icon='ri-file-text-line'
            color='info'
            title={f?.descriptionSection ?? 'Description'}
            subtitle={f?.descriptionSectionSubtitle ?? 'Optional description in both languages'}
          />
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size='small'
                multiline
                rows={3}
                label={f?.description ?? 'Description (EN)'}
                value={form.description}
                onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                sx={fieldSx}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size='small'
                multiline
                rows={3}
                label={f?.descriptionAr ?? 'Description (AR)'}
                value={form.descriptionAr}
                onChange={e => setForm(p => ({ ...p, descriptionAr: e.target.value }))}
                slotProps={{ htmlInput: { dir: 'rtl' } }}
                sx={fieldSx}
              />
            </Grid>
          </Grid>
        </Box>
      </DialogContent>

      {/* ── Actions ── */}
      <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider', gap: 1 }}>
        <Button variant='outlined' onClick={onClose} disabled={saving} sx={{ borderRadius: '10px' }}>
          {t?.common?.cancel ?? 'Cancel'}
        </Button>
        <Button
          variant='contained'
          onClick={handleSave}
          disabled={saving}
          startIcon={saving ? <CircularProgress size={14} color='inherit' /> : undefined}
          sx={{
            borderRadius: '10px',
            background: 'linear-gradient(135deg, var(--mui-palette-primary-light), var(--mui-palette-primary-dark))',
            boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel) / 0.35)',
            '&:hover': { boxShadow: '0 6px 16px rgba(var(--mui-palette-primary-mainChannel) / 0.45)' }
          }}
        >
          {saving ? (t?.common?.saving ?? 'Saving...') : (t?.common?.save ?? 'Save')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default CaseTypeModal
