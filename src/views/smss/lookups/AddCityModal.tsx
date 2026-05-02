'use client'

/**
 * AddCityModal — single-page dialog for creating/editing cities.
 *
 * Layout:
 *   - Centered step heading at top
 *   - Each section = SectionHeader immediately followed by its fields,
 *     all wrapped in a Box so header and fields are visually grouped.
 *   - Outer Box mb separates sections; inner Grid spacing separates fields.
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
  Divider,
  Autocomplete
} from '@mui/material'
import { useLookupsTranslations } from '@/hooks/useLookupsTranslations'
import { useLocale } from '@/app/[lang]/(modules)/risk-management/_context/LocaleContext'
import { createCityAction, updateCityAction } from '@/server/actions/cityActions'
import type { CityListItemDTO, RegionDataType } from '@/services/lookupService'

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
  item: CityListItemDTO | null
  regions: RegionDataType[]
  onClose: () => void
  onSuccess: () => void
}

const emptyForm = { code: '', name: '', nameAr: '', regionCode: '', displayOrder: 0, isActive: true }

// ── Component ─────────────────────────────────────────────────────────────────
const AddCityModal = ({ open, item, regions, onClose, onSuccess }: Props) => {
  const t = useLookupsTranslations()
  const locale = useLocale()
  const isAr = locale === 'ar'
  const f = t?.cities?.form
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
          regionCode: item.regionCode,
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
    if (!form.regionCode) e.regionCode = 'Region is required'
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
        regionCode: form.regionCode,
        displayOrder: Number(form.displayOrder),
        isActive: form.isActive
      }
      const result = isEdit ? await updateCityAction(item!.id, payload) : await createCityAction(payload)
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

  const selectedRegion = regions.find(r => r.code === form.regionCode) ?? null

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
          <i className='ri-building-4-line' style={{ fontSize: 20, color: 'var(--mui-palette-primary-main)' }} />
        </Box>
        <Box>
          <Typography variant='h6' fontWeight={700}>
            {isEdit ? (f?.editTitle ?? 'Edit City') : (f?.addTitle ?? 'Add City')}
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
              bgcolor: 'warning.lighter',
              mb: 1.5
            }}
          >
            <i className='ri-building-4-line' style={{ fontSize: 26, color: 'var(--mui-palette-warning-main)' }} />
          </Box>
          <Typography variant='h5' fontWeight={700} gutterBottom>
            {isEdit ? (f?.editTitle ?? 'Edit City') : (f?.addTitle ?? 'Add City')}
          </Typography>
          <Typography variant='body1' color='text.secondary' sx={{ maxWidth: 480, mx: 'auto' }}>
            {f?.subtitle ?? 'Fill in the city details and assign it to a region'}
          </Typography>
        </Box>

        {/* ── Section 1: Identity — Code + Display Order ── */}
        <Box sx={{ mb: 4 }}>
          <SectionHeader
            icon='ri-fingerprint-line'
            color='primary'
            title={f?.identitySection ?? 'Identity'}
            subtitle={f?.identitySectionSubtitle ?? 'Unique code and display order for this city'}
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
            subtitle={f?.nameSectionSubtitle ?? 'City name in English and Arabic'}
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

        {/* ── Section 3: Region — full-width Autocomplete ── */}
        <Box sx={{ mb: 4 }}>
          <SectionHeader
            icon='ri-map-2-line'
            color='success'
            title={f?.regionSection ?? 'Region'}
            subtitle={f?.regionSectionSubtitle ?? 'Select the region this city belongs to'}
          />
          <Autocomplete
            fullWidth
            options={regions}
            getOptionLabel={r => (isAr && r.nameAr ? `${r.nameAr} (${r.code})` : `${r.name} (${r.code})`)}
            isOptionEqualToValue={(o, v) => o.code === v.code}
            value={selectedRegion}
            onChange={(_, newValue) => {
              setForm(p => ({ ...p, regionCode: newValue?.code ?? '' }))
              if (errors.regionCode) setErrors(prev => ({ ...prev, regionCode: '' }))
            }}
            renderOption={(props, r) => {
              const { key, ...rest } = props
              return (
                <Box key={key} component='li' {...rest}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box
                      sx={{
                        width: 32,
                        height: 32,
                        borderRadius: '8px',
                        bgcolor: 'success.lighter',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}
                    >
                      <i className='ri-map-2-line' style={{ fontSize: 15, color: 'var(--mui-palette-success-main)' }} />
                    </Box>
                    <Box>
                      <Typography variant='body1' fontWeight={500}>
                        {isAr && r.nameAr ? r.nameAr : r.name}
                      </Typography>
                      <Typography variant='body2' color='text.secondary' sx={{ fontFamily: 'monospace' }}>
                        {r.code}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              )
            }}
            renderInput={params => (
              <TextField
                {...params}
                size='small'
                label={f?.regionCode ?? 'Region'}
                required
                error={!!errors.regionCode}
                helperText={errors.regionCode}
                sx={fieldSx}
              />
            )}
          />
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

export default AddCityModal
