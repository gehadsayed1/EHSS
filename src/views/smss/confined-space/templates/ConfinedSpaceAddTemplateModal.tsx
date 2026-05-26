'use client'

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
  IconButton,
  Tooltip,
  Paper,
  MenuItem,
  Autocomplete,
  Chip
} from '@mui/material'

import { useConfinedSpaceTranslations } from '@/hooks/useConfinedSpaceTranslations'
import {
  createConfinedSpaceTemplateAction,
  updateConfinedSpaceTemplateAction
} from '@/server/actions/confinedSpaceTemplateActions'
import { CONFINED_SPACE_PPE, CONFINED_SPACE_ENTRY_CONDITIONS } from '@/constants/confinedSpaceConstants'
import type {
  ConfinedSpaceTemplateListItemDTO,
  CreateTemplateHazardPayload,
  CreateTemplateConditionPayload
} from '@/services/operations-safety-services/confinedSpace'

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

const SectionHeader = ({ icon, color, title, subtitle }: { icon: string; color: string; title: string; subtitle: string }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2, pb: 2, borderBottom: '1.5px solid', borderColor: 'divider' }}>
    <Box sx={{ width: 40, height: 40, borderRadius: '14px', background: `linear-gradient(135deg, var(--mui-palette-${color}-light), var(--mui-palette-${color}-dark))`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: `0 4px 12px rgba(var(--mui-palette-${color}-mainChannel) / 0.35)` }}>
      <i className={icon} style={{ fontSize: 18, color: 'white' }} />
    </Box>
    <Box>
      <Typography variant='h6' fontWeight={700} color='text.primary' sx={{ lineHeight: 1.2 }}>{title}</Typography>
      <Typography variant='body2' color='text.secondary' sx={{ mt: 0.25 }}>{subtitle}</Typography>
    </Box>
  </Box>
)

const emptyHazard = (): CreateTemplateHazardPayload => ({
  name: '', nameAr: '', source: '', sourceAr: '', severity: '', control: '', controlAr: ''
})

const emptyCondition = (): CreateTemplateConditionPayload => ({
  condition: '', conditionAr: '', requirement: '', requirementAr: '', isRequired: true
})

type Props = {
  open: boolean
  item: ConfinedSpaceTemplateListItemDTO | null
  onClose: () => void
  onSuccess: () => void
}

const emptyForm = {
  name: '',
  nameAr: '',
  description: '',
  descriptionAr: '',
  isActive: true
}

const SEVERITY_OPTIONS = ['Low', 'Medium', 'High', 'Critical']

const ConfinedSpaceAddTemplateModal = ({ open, item, onClose, onSuccess }: Props) => {
  const t = useConfinedSpaceTranslations()
  const f = t?.templates?.form
  const val = t?.validation
  const isEdit = !!item

  const [form, setForm] = useState(emptyForm)
  const [hazards, setHazards] = useState<CreateTemplateHazardPayload[]>([emptyHazard()])
  const [conditions, setConditions] = useState<CreateTemplateConditionPayload[]>([])
  const [ppeItems, setPpeItems] = useState<string[]>([])
  const [safetyItems, setSafetyItems] = useState<string[]>([''])
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!open) return

    if (item) {
      setForm({ name: item.name, nameAr: item.nameAr, description: item.description ?? '', descriptionAr: item.descriptionAr ?? '', isActive: item.isActive })
      setHazards(item.hazards.length > 0 ? item.hazards.map(h => ({ name: h.name, nameAr: h.nameAr, source: h.source, sourceAr: h.sourceAr || '', severity: h.severity, control: h.control, controlAr: h.controlAr || '' })) : [emptyHazard()])
      setConditions(item.entryConditions.length > 0 ? item.entryConditions.map(c => ({ condition: c.condition, conditionAr: c.conditionAr, requirement: c.requirement, requirementAr: c.requirementAr || '', isRequired: c.isRequired })) : [])
      setPpeItems(item.requiredPpe.length > 0 ? item.requiredPpe : [])
      setSafetyItems(item.safetyRequirements.length > 0 ? item.safetyRequirements : [''])
    } else {
      setForm(emptyForm)
      setHazards([emptyHazard()])
      setConditions([])
      setPpeItems([])
      setSafetyItems([''])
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

    const payload = {
      name: form.name.trim(),
      nameAr: form.nameAr.trim(),
      description: form.description.trim(),
      descriptionAr: form.descriptionAr.trim(),
      hazards: hazards.filter(h => h.name.trim()).map(h => ({ ...h, severity: h.severity || 'Low' })),
      entryConditions: conditions.filter(c => c.condition.trim()),
      requiredPpe: ppeItems.filter(p => p.trim()),
      safetyRequirements: safetyItems.filter(s => s.trim())
    }

    const result = isEdit
      ? await updateConfinedSpaceTemplateAction(item!.id, { ...payload, id: item!.id, isActive: form.isActive })
      : await createConfinedSpaceTemplateAction(payload)

    setSaving(false)
    if (result.success) { onSuccess(); onClose() }
    else setErrors({ _global: result.error ?? t?.common?.unexpectedError ?? 'Failed to save' })
  }

  return (
    <Dialog open={open} onClose={saving ? undefined : onClose} maxWidth='md' fullWidth
      slotProps={{ paper: { sx: { borderRadius: '20px', boxShadow: '0 24px 64px rgba(0,0,0,0.12)' } } }}>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 2, px: 3, borderBottom: '1px solid', borderColor: 'divider', borderLeft: '4px solid', borderLeftColor: 'warning.main' }}>
        <i className='ri-file-list-3-line' style={{ fontSize: 20, color: 'var(--mui-palette-warning-main)' }} />
        <Typography variant='h6' fontWeight={700} component='span'>
          {isEdit ? (f?.editTitle ?? 'Edit Template') : (f?.addTitle ?? 'Add Template')}
        </Typography>
      </DialogTitle>
      <DialogContent sx={{ px: 3, py: 3 }}>
        <>
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Box sx={{ width: 52, height: 52, borderRadius: '16px', background: 'linear-gradient(135deg, var(--mui-palette-warning-light), var(--mui-palette-warning-dark))', display: 'flex', alignItems: 'center', justifyContent: 'center', mx: 'auto', mb: 1.5, boxShadow: '0 8px 24px rgba(var(--mui-palette-warning-mainChannel) / 0.35)' }}>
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
            <Box sx={{ mb: 2, p: 1.5, borderRadius: '10px', bgcolor: 'error.lighter', border: '1px solid', borderColor: 'error.light' }}>
              <Typography variant='body2' color='error.main'>{errors._global}</Typography>
            </Box>
          )}

          <Box sx={{ mb: 3 }}>
            <SectionHeader icon='ri-information-line' color='warning' title={f?.identitySection ?? 'Identity'} subtitle={f?.identitySectionSubtitle ?? 'Template name and details'} />
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField fullWidth size='small' label={f?.name ?? 'Name (EN)'} value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} error={!!errors.name} helperText={errors.name} sx={fieldSx} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField fullWidth size='small' label={f?.nameAr ?? 'Name (AR)'} value={form.nameAr} onChange={e => setForm(p => ({ ...p, nameAr: e.target.value }))} error={!!errors.nameAr} helperText={errors.nameAr} slotProps={{ htmlInput: { dir: 'rtl' } }} sx={fieldSx} />
              </Grid>
              {isEdit && (
                <Grid size={{ xs: 12, sm: 6 }} sx={{ display: 'flex', alignItems: 'center' }}>
                  <FormControlLabel control={<Switch checked={form.isActive} onChange={e => setForm(p => ({ ...p, isActive: e.target.checked }))} color='warning' />}
                    label={<Typography variant='body2' fontWeight={600}>{form.isActive ? (t?.common?.active ?? 'Active') : (t?.common?.inactive ?? 'Inactive')}</Typography>} />
                </Grid>
              )}
            </Grid>
          </Box>

          <Divider sx={{ my: 2 }} />

          <Box sx={{ mb: 3 }}>
            <SectionHeader icon='ri-file-text-line' color='info' title={f?.descriptionSection ?? 'Description'} subtitle={f?.descriptionSectionSubtitle ?? 'Optional description in both languages'} />
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField fullWidth size='small' multiline rows={3} label={f?.description ?? 'Description (EN)'} value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} sx={fieldSx} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField fullWidth size='small' multiline rows={3} label={f?.descriptionAr ?? 'Description (AR)'} value={form.descriptionAr} onChange={e => setForm(p => ({ ...p, descriptionAr: e.target.value }))} slotProps={{ htmlInput: { dir: 'rtl' } }} sx={fieldSx} />
              </Grid>
            </Grid>
          </Box>

          <Divider sx={{ my: 2 }} />

          <Box sx={{ mb: 3 }}>
            <SectionHeader icon='ri-flask-line' color='warning' title={f?.hazardsSection ?? 'Hazards'} subtitle={f?.hazardsSectionSubtitle ?? 'Define hazards associated with this confined space'} />
            {hazards.length === 0 && <Typography variant='body2' color='text.secondary' sx={{ mb: 2, fontStyle: 'italic' }}>{f?.noHazards ?? 'No hazards added yet'}</Typography>}
            {hazards.map((h, idx) => (
              <Paper key={idx} elevation={0} sx={{ border: '1.5px solid', borderColor: 'divider', borderRadius: '14px', p: 2, mb: 2, bgcolor: 'action.hover' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                  <Typography variant='caption' fontWeight={700} color='text.secondary' sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
                    {f?.hazardNumber ?? 'Hazard #'} {idx + 1}
                  </Typography>
                  {hazards.length > 1 && (
                    <Tooltip title={t?.common?.delete ?? 'Remove'}>
                      <IconButton size='small' color='error' onClick={() => setHazards(prev => prev.filter((_, i) => i !== idx))}>
                        <i className='ri-delete-bin-line' style={{ fontSize: 15 }} />
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField fullWidth size='small' label={f?.hazard ?? 'Hazard (EN)'} value={h.name} onChange={e => setHazards(prev => prev.map((r, i) => i === idx ? { ...r, name: e.target.value } : r))} sx={fieldSx} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField fullWidth size='small' label={f?.hazardAr ?? 'Hazard (AR)'} value={h.nameAr} onChange={e => setHazards(prev => prev.map((r, i) => i === idx ? { ...r, nameAr: e.target.value } : r))} slotProps={{ htmlInput: { dir: 'rtl' } }} sx={fieldSx} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField fullWidth size='small' label={f?.source ?? 'Source (EN)'} value={h.source} onChange={e => setHazards(prev => prev.map((r, i) => i === idx ? { ...r, source: e.target.value } : r))} sx={fieldSx} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField fullWidth size='small' label={f?.sourceAr ?? 'Source (AR)'} value={h.sourceAr} onChange={e => setHazards(prev => prev.map((r, i) => i === idx ? { ...r, sourceAr: e.target.value } : r))} slotProps={{ htmlInput: { dir: 'rtl' } }} sx={fieldSx} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField fullWidth size='small' select label={f?.severity ?? 'Severity'} value={h.severity} onChange={e => setHazards(prev => prev.map((r, i) => i === idx ? { ...r, severity: e.target.value } : r))} sx={fieldSx}>
                      {SEVERITY_OPTIONS.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                    </TextField>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField fullWidth size='small' label={f?.control ?? 'Control (EN)'} value={h.control} onChange={e => setHazards(prev => prev.map((r, i) => i === idx ? { ...r, control: e.target.value } : r))} sx={fieldSx} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField fullWidth size='small' label={f?.controlAr ?? 'Control (AR)'} value={h.controlAr} onChange={e => setHazards(prev => prev.map((r, i) => i === idx ? { ...r, controlAr: e.target.value } : r))} slotProps={{ htmlInput: { dir: 'rtl' } }} sx={fieldSx} />
                  </Grid>
                </Grid>
              </Paper>
            ))}
            <Button variant='outlined' size='small' startIcon={<i className='ri-add-line' />} onClick={() => setHazards(prev => [...prev, emptyHazard()])} sx={{ borderRadius: '10px', borderStyle: 'dashed' }}>
              {f?.addHazard ?? 'Add Hazard'}
            </Button>
          </Box>

          <Divider sx={{ my: 2 }} />

          <Box sx={{ mb: 3 }}>
            <SectionHeader icon='ri-checkbox-line' color='info' title={f?.entryConditionsSection ?? 'Entry Conditions'} subtitle={f?.entryConditionsSectionSubtitle ?? 'Add from predefined list or type custom conditions'} />
            <Autocomplete
              options={CONFINED_SPACE_ENTRY_CONDITIONS}
              getOptionKey={opt => opt.value}
              getOptionLabel={opt => opt.condition}
              value={null}
              onChange={(_, opt) => {
                if (opt) {
                  setConditions(prev => [...prev, {
                    condition: opt.condition,
                    conditionAr: opt.conditionAr,
                    requirement: opt.requirement,
                    requirementAr: opt.requirementAr,
                    isRequired: true
                  }])
                }
              }}
              renderInput={params => <TextField {...params} size='small' label={f?.addCondition ?? 'Add from predefined conditions...'} sx={{ ...fieldSx, mb: 2 }} />}
            />
            {conditions.map((c, idx) => (
              <Paper key={idx} elevation={0} sx={{ border: '1.5px solid', borderColor: 'divider', borderRadius: '14px', p: 2, mb: 2, bgcolor: 'action.hover' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                  <Typography variant='caption' fontWeight={700} color='text.secondary' sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
                    {f?.conditionNumber ?? 'Condition #'} {idx + 1}
                  </Typography>
                  {conditions.length > 1 && (
                    <Tooltip title={t?.common?.delete ?? 'Remove'}>
                      <IconButton size='small' color='error' onClick={() => setConditions(prev => prev.filter((_, i) => i !== idx))}>
                        <i className='ri-delete-bin-line' style={{ fontSize: 15 }} />
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField fullWidth size='small' label={f?.condition ?? 'Condition (EN)'} value={c.condition} onChange={e => setConditions(prev => prev.map((r, i) => i === idx ? { ...r, condition: e.target.value } : r))} sx={fieldSx} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField fullWidth size='small' label={f?.conditionAr ?? 'Condition (AR)'} value={c.conditionAr} onChange={e => setConditions(prev => prev.map((r, i) => i === idx ? { ...r, conditionAr: e.target.value } : r))} slotProps={{ htmlInput: { dir: 'rtl' } }} sx={fieldSx} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField fullWidth size='small' label={f?.requirement ?? 'Requirement (EN)'} value={c.requirement} onChange={e => setConditions(prev => prev.map((r, i) => i === idx ? { ...r, requirement: e.target.value } : r))} sx={fieldSx} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField fullWidth size='small' label={f?.requirementAr ?? 'Requirement (AR)'} value={c.requirementAr} onChange={e => setConditions(prev => prev.map((r, i) => i === idx ? { ...r, requirementAr: e.target.value } : r))} slotProps={{ htmlInput: { dir: 'rtl' } }} sx={fieldSx} />
                  </Grid>
                </Grid>
              </Paper>
            ))}
          </Box>
          <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
            <Button variant='outlined' size='small' startIcon={<i className='ri-add-line' />} onClick={() => setConditions(prev => [...prev, emptyCondition()])} sx={{ borderRadius: '10px', borderStyle: 'dashed' }}>
              {f?.addCondition ?? 'Add Custom Condition'}
            </Button>
          </Box>

          <Divider sx={{ my: 2 }} />

          <Box sx={{ mb: 3 }}>
            <SectionHeader icon='ri-shield-user-line' color='success' title={f?.ppeSection ?? 'Required PPE'} subtitle={f?.ppeSectionSubtitle ?? 'Select required PPE from the predefined list'} />
            <Autocomplete
              multiple
              options={CONFINED_SPACE_PPE}
              getOptionKey={opt => opt.value}
              getOptionLabel={opt => opt.label}
              value={CONFINED_SPACE_PPE.filter(p => ppeItems.includes(p.value))}
              onChange={(_, selected) => setPpeItems(selected.map(p => p.value))}
              renderInput={params => <TextField {...params} size='small' label={f?.addPpe ?? 'Select required PPE...'} sx={fieldSx} />}
              renderTags={(selected, getTagProps) =>
                selected.map((opt, idx) => {
                  const { key, ...tagProps } = getTagProps({ index: idx })

                  return <Chip key={key} size='small' label={opt.label} {...tagProps} sx={{ borderRadius: '8px', fontWeight: 600 }} />
                })
              }
            />
          </Box>

          <Divider sx={{ my: 2 }} />

          <Box sx={{ mb: 3 }}>
            <SectionHeader icon='ri-safe-line' color='error' title={f?.safetyRequirementsSection ?? 'Safety Requirements'} subtitle={f?.safetyRequirementsSectionSubtitle ?? 'Define additional safety requirements'} />
            {safetyItems.map((item, idx) => (
              <Box key={idx} sx={{ display: 'flex', gap: 1, mb: 1.5, alignItems: 'center' }}>
                <TextField fullWidth size='small' label={f?.safetyItem ?? 'Safety Requirement'} value={item} onChange={e => setSafetyItems(prev => prev.map((r, i) => i === idx ? e.target.value : r))} sx={fieldSx} />
                {safetyItems.length > 1 && (
                  <IconButton size='small' color='error' onClick={() => setSafetyItems(prev => prev.filter((_, i) => i !== idx))}>
                    <i className='ri-close-line' style={{ fontSize: 16 }} />
                  </IconButton>
                )}
              </Box>
            ))}
            <Button variant='outlined' size='small' startIcon={<i className='ri-add-line' />} onClick={() => setSafetyItems(prev => [...prev, ''])} sx={{ borderRadius: '10px', borderStyle: 'dashed', mt: 1 }}>
              {f?.addSafetyRequirement ?? 'Add Requirement'}
            </Button>
          </Box>
        </>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider', gap: 1 }}>
        <Button variant='outlined' onClick={onClose} disabled={saving} sx={{ borderRadius: '10px' }}>{t?.common?.cancel ?? 'Cancel'}</Button>
        <Button variant='contained' onClick={handleSave} disabled={saving} startIcon={saving ? <CircularProgress size={14} color='inherit' /> : undefined}
          sx={{ borderRadius: '10px', background: 'linear-gradient(135deg, var(--mui-palette-warning-light), var(--mui-palette-warning-dark))', boxShadow: '0 4px 12px rgba(var(--mui-palette-warning-mainChannel) / 0.35)', '&:hover': { boxShadow: '0 6px 16px rgba(var(--mui-palette-warning-mainChannel) / 0.45)' } }}>
          {saving ? (t?.common?.saving ?? 'Saving...') : (t?.common?.save ?? 'Save')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default ConfinedSpaceAddTemplateModal
