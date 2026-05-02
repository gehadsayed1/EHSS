'use client'

/**
 * AddActivityModal — single-page dialog for creating/editing activities.
 *
 * Layout:
 *   - Centered step heading at top
 *   - Each section = SectionHeader immediately followed by its fields,
 *     all wrapped in a Box so header and fields are visually grouped.
 *   - Outer Grid spacing separates sections; inner fields use their own spacing.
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
import { useLookupsTranslations } from '@/hooks/useLookupsTranslations'
import { createActivityAction, updateActivityAction } from '@/server/actions/activityActions'
import type { ActivityListItemDTO } from '@/services/lookupService'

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

// ── Section header — no bottom margin; spacing is owned by the parent Box ─────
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
  item: ActivityListItemDTO | null
  onClose: () => void
  onSuccess: () => void
}

const emptyForm = {
  code: '',
  name: '',
  nameAr: '',
  description: '',
  descriptionAr: '',
  displayOrder: 0,
  isActive: true
}

// ── Component ─────────────────────────────────────────────────────────────────
const AddActivityModal = ({ open, item, onClose, onSuccess }: Props) => {
  const t = useLookupsTranslations()
  const f = t?.activities?.form
  const isEdit = !!item

  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (open) {
      if (item) {
        setForm({
          code: item.code,
          name: item.name,
          nameAr: item.nameAr,
          description: item.description ?? '',
          descriptionAr: item.descriptionAr ?? '',
          displayOrder: item.displayOrder,
          isActive: item.isActive
        })
      } else {
        setForm(emptyForm)
      }
      setErrors({})
    }
  }, [open, item])

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.code.trim()) e.code = 'Code is required'
    if (!form.name.trim()) e.name = 'Name is required'
    if (!form.nameAr.trim()) e.nameAr = 'Arabic name is required'
    if (form.displayOrder < 0) e.displayOrder = 'Display order must be ≥ 0'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async () => {
    if (!validate()) return
    setSaving(true)
    try {
      const payload = {
        ...(isEdit ? { id: item!.id } : {}),
        code: form.code.trim(),
        name: form.name.trim(),
        nameAr: form.nameAr.trim(),
        description: form.description.trim() || null,
        descriptionAr: form.descriptionAr.trim() || null,
        displayOrder: Number(form.displayOrder),
        isActive: form.isActive
      }
      const result = isEdit ? await updateActivityAction(item!.id, payload) : await createActivityAction(payload)
      if (result.success) {
        onSuccess()
        onClose()
      } else {
        setErrors({ submit: result.error ?? t?.common?.saveFailed ?? 'Save failed' })
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={() => !saving && onClose()}
      maxWidth='md'
      fullWidth
      PaperProps={{ sx: { borderRadius: '14px' } }}
    >
      {/* ── Dialog header bar ── */}
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          borderBottom: '1px solid',
          borderColor: 'divider',
          pb: 2,
          position: 'relative',
          '&::before': {
            content: '""',
            position: 'absolute',
            insetInlineStart: 0,
            top: 0,
            bottom: 0,
            width: 5,
            borderRadius: '14px 0 0 0',
            background: 'linear-gradient(180deg, var(--mui-palette-primary-main), var(--mui-palette-primary-light))'
          }
        }}
      >
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: '14px',
            bgcolor: 'primary.lighter',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <i className='ri-run-line' style={{ fontSize: 20, color: 'var(--mui-palette-primary-main)' }} />
        </Box>
        <Box>
          <Typography variant='h6' fontWeight={700}>
            {isEdit ? (f?.editTitle ?? 'Edit Activity') : (f?.addTitle ?? 'Add Activity')}
          </Typography>
          <Typography variant='caption' color='text.secondary'>
            {item?.code ?? ''}
          </Typography>
        </Box>
      </DialogTitle>

      {/* ── Form content ── */}
      <DialogContent sx={{ pt: 3, pb: 1 }}>
        {/* Step heading */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 52,
              height: 52,
              borderRadius: '14px',
              bgcolor: 'primary.lighter',
              mb: 1.5
            }}
          >
            <i className='ri-run-line' style={{ fontSize: 26, color: 'var(--mui-palette-primary-main)' }} />
          </Box>
          <Typography variant='h5' fontWeight={700} gutterBottom>
            {isEdit ? (f?.editTitle ?? 'Edit Activity') : (f?.addTitle ?? 'Add Activity')}
          </Typography>
          <Typography variant='body1' color='text.secondary' sx={{ maxWidth: 480, mx: 'auto' }}>
            {f?.subtitle ?? 'Fill in the activity details in both languages'}
          </Typography>
        </Box>

        {/* ── Section 1: Identity — Code + Display Order ── */}
        <Box sx={{ mb: 4 }}>
          <SectionHeader
            icon='ri-fingerprint-line'
            color='primary'
            title={f?.identitySection ?? 'Identity'}
            subtitle={f?.identitySectionSubtitle ?? 'Unique code and display order for this activity'}
          />
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size='small'
                label={f?.code ?? 'Code'}
                value={form.code}
                onChange={e => setForm(p => ({ ...p, code: e.target.value }))}
                error={!!errors.code}
                helperText={errors.code}
                required
                sx={fieldSx}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size='small'
                type='number'
                label={f?.displayOrder ?? 'Display Order'}
                value={form.displayOrder}
                onChange={e => setForm(p => ({ ...p, displayOrder: Number(e.target.value) }))}
                error={!!errors.displayOrder}
                helperText={errors.displayOrder}
                required
                sx={fieldSx}
              />
            </Grid>
          </Grid>
        </Box>

        {/* ── Section 2: Name — EN + AR ── */}
        <Box sx={{ mb: 4 }}>
          <SectionHeader
            icon='ri-translate-2'
            color='info'
            title={f?.nameSection ?? 'Name'}
            subtitle={f?.nameSectionSubtitle ?? 'Activity name in English and Arabic'}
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
                required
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
                required
                inputProps={{ dir: 'rtl' }}
                sx={fieldSx}
              />
            </Grid>
          </Grid>
        </Box>

        {/* ── Section 3: Description — EN + AR ── */}
        <Box sx={{ mb: 3 }}>
          <SectionHeader
            icon='ri-file-text-line'
            color='warning'
            title={f?.descriptionSection ?? 'Description'}
            subtitle={f?.descriptionSectionSubtitle ?? 'Optional description in English and Arabic'}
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
                inputProps={{ dir: 'rtl' }}
                sx={fieldSx}
              />
            </Grid>
          </Grid>
        </Box>

        {/* ── Status toggle ── */}
        <Divider sx={{ mb: 2 }} />
        <FormControlLabel
          control={
            <Switch
              checked={form.isActive}
              onChange={e => setForm(p => ({ ...p, isActive: e.target.checked }))}
              sx={{
                '& .MuiSwitch-switchBase.Mui-checked': { color: 'primary.main' },
                '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: 'primary.main' }
              }}
            />
          }
          label={
            <Typography variant='body2' fontWeight={600}>
              {form.isActive ? (t?.common?.active ?? 'Active') : (t?.common?.inactive ?? 'Inactive')}
            </Typography>
          }
        />

        {/* Submit error */}
        {errors.submit && (
          <Typography color='error' variant='body2' sx={{ mt: 1.5 }}>
            {errors.submit}
          </Typography>
        )}
      </DialogContent>

      {/* ── Actions ── */}
      <DialogActions sx={{ px: 3, pb: 2.5, pt: 1.5, gap: 1, borderTop: '1px solid', borderColor: 'divider' }}>
        <Button
          variant='outlined'
          color='secondary'
          onClick={onClose}
          disabled={saving}
          sx={{ borderRadius: '6px', textTransform: 'none', fontWeight: 600 }}
        >
          {t?.common?.cancel ?? 'Cancel'}
        </Button>
        <Button
          variant='contained'
          onClick={handleSubmit}
          disabled={saving}
          startIcon={saving ? <CircularProgress size={16} color='inherit' /> : undefined}
          sx={{
            borderRadius: '6px',
            textTransform: 'none',
            fontWeight: 700,
            background: 'linear-gradient(135deg, var(--mui-palette-primary-main), var(--mui-palette-primary-dark))',
            boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel) / 0.4)'
          }}
        >
          {saving ? (t?.common?.saving ?? 'Saving...') : (t?.common?.save ?? 'Save')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default AddActivityModal
