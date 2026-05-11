'use client'

/**
 * AddEnvTemplateModal — create / edit an Environmental Template.
 * Translations: useEnvironmentalTranslations → t.templates.form
 * Grid: MUI v6 size={{ xs, sm }} — no item prop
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
  MenuItem,
  IconButton,
  Tooltip,
  Paper
} from '@mui/material'
import { useEnvironmentalTranslations } from '@/hooks/useEnvironmentalTranslations'
import { createTemplateAction, updateTemplateAction } from '@/server/actions/environmentalTemplateActions'
import { getTemplateById } from '@/services/operations-safety-services/environmental'
import type {
  EnvironmentalTemplateListItemDTO,
  EnvironmentalTemplateDetailType,
  CaseTypeDTO,
  CreateTemplateRequirementPayload
} from '@/services/operations-safety-services/environmental'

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

// ── Empty requirement row ─────────────────────────────────────────────────────
const emptyRequirement = (): CreateTemplateRequirementPayload => ({
  requirement: '',
  requirementAr: '',
  correctiveAction: '',
  correctiveActionAr: ''
})

// ── Types ─────────────────────────────────────────────────────────────────────
type Props = {
  open: boolean
  item: EnvironmentalTemplateListItemDTO | null
  caseTypes: CaseTypeDTO[]
  onClose: () => void
  onSuccess: () => void
}

const emptyForm = {
  name: '',
  nameAr: '',
  description: '',
  descriptionAr: '',
  caseTypeId: '',
  isActive: true
}

// ── Component ─────────────────────────────────────────────────────────────────
const AddEnvTemplateModal = ({ open, item, caseTypes, onClose, onSuccess }: Props) => {
  const t = useEnvironmentalTranslations()
  const f = t?.templates?.form
  const val = t?.validation
  const isEdit = !!item

  const [form, setForm] = useState(emptyForm)
  const [requirements, setRequirements] = useState<CreateTemplateRequirementPayload[]>([emptyRequirement()])
  const [saving, setSaving] = useState(false)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Load full detail (with requirements) when editing
  useEffect(() => {
    if (!open) return

    if (item) {
      setLoadingDetail(true)
      getTemplateById(item.id)
        .then((detail: EnvironmentalTemplateDetailType) => {
          setForm({
            name: detail.name,
            nameAr: detail.nameAr,
            description: detail.description ?? '',
            descriptionAr: detail.descriptionAr ?? '',
            caseTypeId: detail.caseTypeId,
            isActive: detail.isActive
          })
          setRequirements(
            detail.requirements.length > 0
              ? detail.requirements.map(r => ({
                  requirement: r.description,
                  requirementAr: r.descriptionAr,
                  correctiveAction: '',
                  correctiveActionAr: ''
                }))
              : [emptyRequirement()]
          )
        })
        .catch(() => {
          setForm({
            name: item.name,
            nameAr: item.nameAr,
            description: '',
            descriptionAr: '',
            caseTypeId: item.caseTypeId,
            isActive: item.isActive
          })
          setRequirements([emptyRequirement()])
        })
        .finally(() => setLoadingDetail(false))
    } else {
      setForm(emptyForm)
      setRequirements([emptyRequirement()])
    }

    setErrors({})
  }, [open, item])

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = val?.nameRequired ?? 'Name (EN) is required'
    if (!form.nameAr.trim()) e.nameAr = val?.nameArRequired ?? 'Name (AR) is required'
    if (!form.caseTypeId) e.caseTypeId = val?.caseTypeRequired ?? 'Case type is required'
    requirements.forEach((req, i) => {
      if (!req.requirement.trim()) e[`req_${i}_requirement`] = val?.required ?? 'Required'
      if (!req.requirementAr.trim()) e[`req_${i}_requirementAr`] = val?.required ?? 'Required'
    })
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSave = async () => {
    if (!validate()) return
    setSaving(true)

    const payload = {
      name: form.name.trim(),
      nameAr: form.nameAr.trim(),
      description: form.description.trim(),
      descriptionAr: form.descriptionAr.trim(),
      caseTypeId: Number(form.caseTypeId),
      requirements: requirements.filter(r => r.requirement.trim())
    }

    const result = isEdit
      ? await updateTemplateAction(item!.id, { ...payload, id: item!.id, isActive: form.isActive })
      : await createTemplateAction(payload)

    setSaving(false)

    if (result.success) {
      onSuccess()
      onClose()
    } else {
      setErrors({ _global: result.error ?? t?.common?.unexpectedError ?? 'Failed to save' })
    }
  }

  const addRequirement = () => setRequirements(prev => [...prev, emptyRequirement()])
  const removeRequirement = (index: number) => setRequirements(prev => prev.filter((_, i) => i !== index))
  const updateRequirement = (index: number, field: keyof CreateTemplateRequirementPayload, value: string) =>
    setRequirements(prev => prev.map((r, i) => (i === index ? { ...r, [field]: value } : r)))

  return (
    <Dialog
      open={open}
      onClose={saving ? undefined : onClose}
      maxWidth='md'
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
          borderLeftColor: 'success.main'
        }}
      >
        <i className='ri-file-list-3-line' style={{ fontSize: 20, color: 'var(--mui-palette-success-main)' }} />
        <Typography variant='h6' fontWeight={700}>
          {isEdit ? (f?.editTitle ?? 'Edit Template') : (f?.addTitle ?? 'Add Template')}
        </Typography>
      </DialogTitle>

      {/* ── Content ── */}
      <DialogContent sx={{ px: 3, py: 3 }}>
        {loadingDetail ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            {/* Step heading */}
            <Box sx={{ textAlign: 'center', mb: 3 }}>
              <Box
                sx={{
                  width: 52,
                  height: 52,
                  borderRadius: '16px',
                  background:
                    'linear-gradient(135deg, var(--mui-palette-success-light), var(--mui-palette-success-dark))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 1.5,
                  boxShadow: '0 8px 24px rgba(var(--mui-palette-success-mainChannel) / 0.35)'
                }}
              >
                <i className='ri-file-list-3-line' style={{ fontSize: 24, color: 'white' }} />
              </Box>
              <Typography variant='h5' fontWeight={700} color='text.primary'>
                {isEdit ? (f?.editTitle ?? 'Edit Template') : (f?.addTitle ?? 'Add Template')}
              </Typography>
              <Typography variant='body1' color='text.secondary' sx={{ mt: 0.5 }}>
                {f?.subtitle ?? 'Fill in the template details in both languages'}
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
                subtitle={f?.identitySectionSubtitle ?? 'Template name and case type'}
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
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    size='small'
                    select
                    label={f?.caseType ?? 'Case Type'}
                    value={form.caseTypeId}
                    onChange={e => setForm(p => ({ ...p, caseTypeId: e.target.value }))}
                    error={!!errors.caseTypeId}
                    helperText={errors.caseTypeId}
                    sx={fieldSx}
                  >
                    {caseTypes.map(ct => (
                      <MenuItem key={ct.id} value={ct.id}>
                        {ct.name}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                {isEdit && (
                  <Grid size={{ xs: 12, sm: 6 }} sx={{ display: 'flex', alignItems: 'center' }}>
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
            <Box sx={{ mb: 3 }}>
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

            <Divider sx={{ my: 2 }} />

            {/* ── Requirements section ── */}
            <Box>
              <SectionHeader
                icon='ri-task-line'
                color='warning'
                title={f?.requirementsSection ?? 'Requirements'}
                subtitle={f?.requirementsSectionSubtitle ?? 'Define requirements auto-generated when a case is created'}
              />

              {requirements.length === 0 && (
                <Typography variant='body2' color='text.secondary' sx={{ mb: 2, fontStyle: 'italic' }}>
                  {f?.noRequirements ?? 'No requirements added yet'}
                </Typography>
              )}

              {requirements.map((req, index) => (
                <Paper
                  key={index}
                  elevation={0}
                  sx={{
                    border: '1.5px solid',
                    borderColor: 'divider',
                    borderRadius: '14px',
                    p: 2,
                    mb: 2,
                    bgcolor: 'action.hover'
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                    <Typography
                      variant='caption'
                      fontWeight={700}
                      color='text.secondary'
                      sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}
                    >
                      {f?.requirementNumber ?? 'Requirement #'} {index + 1}
                    </Typography>
                    {requirements.length > 1 && (
                      <Tooltip title={t?.common?.delete ?? 'Remove'}>
                        <IconButton size='small' color='error' onClick={() => removeRequirement(index)}>
                          <i className='ri-delete-bin-line' style={{ fontSize: 15 }} />
                        </IconButton>
                      </Tooltip>
                    )}
                  </Box>

                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        fullWidth
                        size='small'
                        multiline
                        rows={2}
                        label={f?.requirement ?? 'Requirement (EN)'}
                        value={req.requirement}
                        onChange={e => updateRequirement(index, 'requirement', e.target.value)}
                        error={!!errors[`req_${index}_requirement`]}
                        helperText={errors[`req_${index}_requirement`]}
                        sx={fieldSx}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        fullWidth
                        size='small'
                        multiline
                        rows={2}
                        label={f?.requirementAr ?? 'Requirement (AR)'}
                        value={req.requirementAr}
                        onChange={e => updateRequirement(index, 'requirementAr', e.target.value)}
                        error={!!errors[`req_${index}_requirementAr`]}
                        helperText={errors[`req_${index}_requirementAr`]}
                        slotProps={{ htmlInput: { dir: 'rtl' } }}
                        sx={fieldSx}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        fullWidth
                        size='small'
                        multiline
                        rows={2}
                        label={f?.correctiveAction ?? 'Corrective Action (EN)'}
                        value={req.correctiveAction}
                        onChange={e => updateRequirement(index, 'correctiveAction', e.target.value)}
                        sx={fieldSx}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        fullWidth
                        size='small'
                        multiline
                        rows={2}
                        label={f?.correctiveActionAr ?? 'Corrective Action (AR)'}
                        value={req.correctiveActionAr}
                        onChange={e => updateRequirement(index, 'correctiveActionAr', e.target.value)}
                        slotProps={{ htmlInput: { dir: 'rtl' } }}
                        sx={fieldSx}
                      />
                    </Grid>
                  </Grid>
                </Paper>
              ))}

              <Button
                variant='outlined'
                size='small'
                startIcon={<i className='ri-add-line' />}
                onClick={addRequirement}
                sx={{ borderRadius: '10px', borderStyle: 'dashed' }}
              >
                {f?.addRequirement ?? 'Add Requirement'}
              </Button>
            </Box>
          </>
        )}
      </DialogContent>

      {/* ── Actions ── */}
      <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider', gap: 1 }}>
        <Button variant='outlined' onClick={onClose} disabled={saving} sx={{ borderRadius: '10px' }}>
          {t?.common?.cancel ?? 'Cancel'}
        </Button>
        <Button
          variant='contained'
          onClick={handleSave}
          disabled={saving || loadingDetail}
          startIcon={saving ? <CircularProgress size={14} color='inherit' /> : undefined}
          sx={{
            borderRadius: '10px',
            background: 'linear-gradient(135deg, var(--mui-palette-success-light), var(--mui-palette-success-dark))',
            boxShadow: '0 4px 12px rgba(var(--mui-palette-success-mainChannel) / 0.35)',
            '&:hover': { boxShadow: '0 6px 16px rgba(var(--mui-palette-success-mainChannel) / 0.45)' }
          }}
        >
          {saving ? (t?.common?.saving ?? 'Saving...') : (t?.common?.save ?? 'Save')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default AddEnvTemplateModal
