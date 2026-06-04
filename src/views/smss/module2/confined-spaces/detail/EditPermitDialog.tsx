'use client'

import { useState, useMemo, useCallback } from 'react'

import { useParams } from 'next/navigation'

import {
  Dialog, DialogContent, Button,
  Grid, TextField, Box, Autocomplete, Chip, CircularProgress, Divider,
  Typography, IconButton, Alert, Switch, FormControlLabel
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'
import { Plus, X, Save, PenSquare } from 'lucide-react'

import { updatePermitAction } from '@/server/actions/confinedSpaceActions'
import { useConfinedSpaceTranslations } from '@/hooks/useConfinedSpaceTranslations'
import { CONFINED_SPACE_PPE, CONFINED_SPACE_ENTRY_CONDITIONS } from '@/constants/confinedSpaceConstants'
import type { ConfinedSpacePermitDetailType, ConfinedSpaceHazard, ConfinedSpaceEntryCondition, PpeItemDto, SafetyRequirementItemDto } from '@/services/operations-safety-services/confinedSpace'

interface Props {
  open: boolean
  setOpen: (v: boolean) => void
  permit: ConfinedSpacePermitDetailType
  ssrUsers: Array<{ id: string; fullName: string; fullNameAr: string }>
  onSuccess: () => void
}

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    '& fieldset': { borderColor: 'divider', borderWidth: '1.5px' },
    '&:hover fieldset': { borderColor: 'primary.light' },
    '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' }
  },
  '& .MuiInputLabel-root': { fontSize: '0.875rem' },
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem' }
}

const SectionHeader = ({ icon, title, subtitle }: { icon: string; title: string; subtitle: string }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3, pb: 2, borderBottom: '1.5px solid', borderColor: 'divider' }}>
    <Box sx={{ width: 38, height: 38, borderRadius: '12px', background: 'linear-gradient(135deg, var(--mui-palette-warning-light), var(--mui-palette-warning-dark))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 12px rgba(var(--mui-palette-warning-mainChannel) / 0.3)' }}>
      <i className={icon} style={{ fontSize: 17, color: 'white' }} />
    </Box>
    <Box>
      <Typography variant='subtitle1' fontWeight={700} color='text.primary' sx={{ lineHeight: 1.2 }}>{title}</Typography>
      <Typography variant='caption' color='text.secondary'>{subtitle}</Typography>
    </Box>
  </Box>
)

const EditPermitDialog = ({ open, setOpen, permit, ssrUsers, onSuccess }: Props) => {
  const { lang } = useParams() as { lang: 'ar' | 'en' }
  const isAr = lang === 'ar'
  const t = useConfinedSpaceTranslations()
  const val = t?.validation

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const uniqueUsers = useMemo(() => {
    const seen = new Set<string>()

    
return ssrUsers.filter(u => {
      const id = String(u.id)

      if (seen.has(id)) return false
      seen.add(id)
      
return true
    })
  }, [ssrUsers])

  const [hazards, setHazards] = useState<ConfinedSpaceHazard[]>(permit.hazards ?? [])
  const [entryConditions, setEntryConditions] = useState<ConfinedSpaceEntryCondition[]>(permit.entryConditions ?? [])
  const [requiredPpe, setRequiredPpe] = useState<string[]>(permit.requiredPpe ?? [])

  const schema = v.object({
    location: v.pipe(v.string(), v.minLength(1, val?.locationRequired ?? 'Location (EN) is required')),
    locationAr: v.pipe(v.string(), v.minLength(1, val?.locationArRequired ?? 'Location (AR) is required')),
    boundaries: v.pipe(v.string()),
    boundariesAr: v.pipe(v.string()),
    startDate: v.pipe(v.string(), v.minLength(1, val?.startDateRequired ?? 'Start date is required')),
    endDate: v.pipe(v.string(), v.minLength(1, val?.endDateRequired ?? 'End date is required')),
    supervisorId: v.pipe(v.string(), v.minLength(1, val?.supervisorRequired ?? 'Supervisor is required')),
    safetySupervisorId: v.pipe(v.string(), v.minLength(1, val?.safetySupervisorRequired ?? 'Safety Supervisor is required')),
    workerIds: v.pipe(v.array(v.string())),
  })

  type FormData = v.InferInput<typeof schema>

  const { control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: valibotResolver(schema),
    defaultValues: {
      location: permit.location ?? '',
      locationAr: permit.locationAr ?? '',
      boundaries: permit.boundaries ?? '',
      boundariesAr: permit.boundariesAr ?? '',
      startDate: permit.startDate?.slice(0, 16) ?? '',
      endDate: permit.endDate?.slice(0, 16) ?? '',
      supervisorId: permit.supervisorId ?? '',
      safetySupervisorId: permit.safetySupervisorId ?? '',
      workerIds: permit.workers?.map(w => w.workerId) ?? [],
    }
  })

  const onSubmit = useCallback(async (data: FormData) => {
    setSubmitting(true)
    setError('')

    try {
      const safetyReqs = permit.safetyRequirements ?? []
      const requiredPpeItems: PpeItemDto[] = requiredPpe.map(p => ({ name: p, nameAr: p, isMet: false }))
      const safetyRequirementItems: SafetyRequirementItemDto[] = safetyReqs.map(s => ({ name: s, nameAr: s, isMet: false }))

      const result = await updatePermitAction(permit.id, {
        id: permit.id,
        ...data,
        hazards,
        entryConditions,
        requiredPpe,
        safetyRequirements: safetyReqs,
        requiredPpeItems,
        safetyRequirementItems,
      })

      if (!result.success) {
        setError(result.error || 'Failed to update permit')
        
return
      }

      setOpen(false)
      onSuccess()
    } catch {
      setError('An unexpected error occurred')
    } finally {
      setSubmitting(false)
    }
  }, [permit, hazards, entryConditions, requiredPpe, setOpen, onSuccess])

  const addHazard = () => {
    setHazards(prev => [...prev, { name: '', nameAr: '', source: '', sourceAr: null, severity: 'Medium', control: '', controlAr: null }])
  }

  const updateHazard = (idx: number, field: keyof ConfinedSpaceHazard, value: string) => {
    setHazards(prev => prev.map((h, i) => i === idx ? { ...h, [field]: value } : h))
  }

  const removeHazard = (idx: number) => {
    setHazards(prev => prev.filter((_, i) => i !== idx))
  }

  const addCondition = () => {
    setEntryConditions(prev => [...prev, { condition: '', conditionAr: '', requirement: '', requirementAr: null, isRequired: true, isMet: false, notes: null }])
  }

  const updateCondition = (idx: number, field: keyof ConfinedSpaceEntryCondition, value: any) => {
    setEntryConditions(prev => prev.map((c, i) => i === idx ? { ...c, [field]: value } : c))
  }

  const removeCondition = (idx: number) => {
    setEntryConditions(prev => prev.filter((_, i) => i !== idx))
  }

  return (
    <Dialog fullWidth open={open} onClose={() => !submitting && setOpen(false)} maxWidth='md' scroll='body'
      PaperProps={{ sx: { borderRadius: '16px', overflow: 'hidden', bgcolor: 'background.paper' } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, p: 4, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ width: 50, height: 50, borderRadius: '14px', background: 'linear-gradient(135deg, var(--mui-palette-warning-light), var(--mui-palette-warning-dark))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 12px rgba(var(--mui-palette-warning-mainChannel) / 0.35)' }}>
          <PenSquare size={24} color='white' />
        </Box>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant='h5' fontWeight={700} sx={{ lineHeight: 1.2 }}>
            {isAr ? 'تعديل التصريح' : 'Edit Confined Space Permit'}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }}>
            {isAr ? 'تحديث بيانات التصريح والمخاطر وشروط الدخول' : 'Update permit details, hazards, and entry conditions'}
          </Typography>
        </Box>
      </Box>

      <DialogContent sx={{ p: 0 }}>
        <Box sx={{ p: 4 }}>
          {error && (
            <Alert severity='error' sx={{ mb: 3, borderRadius: '10px' }} onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            <SectionHeader icon='ri-map-pin-line' title={isAr ? 'الموقع والتوقيت' : 'Location & Schedule'} subtitle={isAr ? 'تحديث موقع وتوقيت التصريح' : 'Update permit location and schedule'} />
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid size={{ xs: 12, md: 6 }}>
                <Controller name='location' control={control} render={({ field }) => (
                  <TextField {...field} fullWidth label={t?.form?.fields?.locationEn ?? 'Location (EN)'} error={!!errors.location} helperText={errors.location?.message} sx={fieldSx} />
                )} />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Controller name='locationAr' control={control} render={({ field }) => (
                  <TextField {...field} fullWidth label={t?.form?.fields?.locationAr ?? 'Location (AR)'} error={!!errors.locationAr} helperText={errors.locationAr?.message} sx={fieldSx} dir='rtl' />
                )} />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Controller name='boundaries' control={control} render={({ field }) => (
                  <TextField {...field} fullWidth label={t?.form?.fields?.boundariesEn ?? 'Boundaries (EN)'} sx={fieldSx} />
                )} />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Controller name='boundariesAr' control={control} render={({ field }) => (
                  <TextField {...field} fullWidth label={t?.form?.fields?.boundariesAr ?? 'Boundaries (AR)'} sx={fieldSx} dir='rtl' />
                )} />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Controller name='startDate' control={control} render={({ field }) => (
                  <TextField {...field} fullWidth type='datetime-local' label={t?.form?.fields?.startDate ?? 'Start Date'} error={!!errors.startDate} helperText={errors.startDate?.message} sx={fieldSx} InputLabelProps={{ shrink: true }} />
                )} />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Controller name='endDate' control={control} render={({ field }) => (
                  <TextField {...field} fullWidth type='datetime-local' label={t?.form?.fields?.endDate ?? 'End Date'} error={!!errors.endDate} helperText={errors.endDate?.message} sx={fieldSx} InputLabelProps={{ shrink: true }} />
                )} />
              </Grid>
            </Grid>

            <SectionHeader icon='ri-team-line' title={isAr ? 'المسؤولون والعمال' : 'Assignment'} subtitle={isAr ? 'تحديث المشرفين والعمال المكلفين' : 'Update supervisors and assigned workers'} />
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid size={{ xs: 12, md: 6 }}>
                <Controller name='supervisorId' control={control} render={({ field: { value, onChange } }) => (
                  <Autocomplete
                    options={uniqueUsers}
                    getOptionKey={opt => String(opt.id)}
                    getOptionLabel={opt => (isAr ? opt.fullNameAr || opt.fullName : opt.fullName)}
                    value={uniqueUsers.find(u => u.id === value) || null}
                    onChange={(_, v) => onChange(v ? v.id : '')}
                    renderInput={params => <TextField {...params} fullWidth label={t?.form?.fields?.supervisor ?? 'Supervisor'} error={!!errors.supervisorId} helperText={errors.supervisorId?.message} sx={fieldSx} />}
                  />
                )} />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Controller name='safetySupervisorId' control={control} render={({ field: { value, onChange } }) => (
                  <Autocomplete
                    options={uniqueUsers}
                    getOptionKey={opt => String(opt.id)}
                    getOptionLabel={opt => (isAr ? opt.fullNameAr || opt.fullName : opt.fullName)}
                    value={uniqueUsers.find(u => u.id === value) || null}
                    onChange={(_, v) => onChange(v ? v.id : '')}
                    renderInput={params => <TextField {...params} fullWidth label={t?.form?.fields?.safetySupervisor ?? 'Safety Supervisor'} error={!!errors.safetySupervisorId} helperText={errors.safetySupervisorId?.message} sx={fieldSx} />}
                  />
                )} />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <Controller name='workerIds' control={control} render={({ field: { value, onChange } }) => (
                  <Autocomplete
                    multiple
                    options={uniqueUsers}
                    getOptionKey={opt => String(opt.id)}
                    getOptionLabel={opt => (isAr ? opt.fullNameAr || opt.fullName : opt.fullName)}
                    value={uniqueUsers.filter(u => value.includes(u.id))}
                    onChange={(_, v) => onChange(v.map(u => u.id))}
                    renderInput={params => <TextField {...params} fullWidth label={t?.form?.fields?.workers ?? 'Workers'} sx={fieldSx} />}
                    renderTags={(selected, getTagProps) =>
                      selected.map((u, idx) => {
                        const { key, ...tagProps } = getTagProps({ index: idx })

                        
return <Chip key={key} size='small' label={isAr ? u.fullNameAr || u.fullName : u.fullName} {...tagProps} sx={{ borderRadius: '8px', fontWeight: 600 }} />
                      })
                    }
                  />
                )} />
              </Grid>
            </Grid>

            <SectionHeader icon='ri-alert-line' title={isAr ? 'المخاطر' : 'Hazards'} subtitle={isAr ? 'تحديث المخاطر المحددة للتصريح' : 'Update permit-specific hazards'} />
            <Box sx={{ mb: 4 }}>
              {hazards.map((h, idx) => (
                <Box key={idx} sx={{ display: 'flex', gap: 1.5, mb: 2, p: 2, border: '1px solid', borderColor: 'divider', borderRadius: '12px', bgcolor: 'action.hover' }}>
                  <Box sx={{ flex: 1, display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'flex-start' }}>
                    <TextField size='small' label={isAr ? 'الاسم (EN)' : 'Name (EN)'} value={h.name} onChange={e => updateHazard(idx, 'name', e.target.value)} sx={{ minWidth: 170, flex: 1, ...fieldSx }} />
                    <TextField size='small' label={isAr ? 'الاسم (AR)' : 'Name (AR)'} value={h.nameAr} onChange={e => updateHazard(idx, 'nameAr', e.target.value)} sx={{ minWidth: 170, flex: 1, ...fieldSx }} dir='rtl' />
                    <TextField size='small' label={isAr ? 'المصدر' : 'Source'} value={h.source} onChange={e => updateHazard(idx, 'source', e.target.value)} sx={{ minWidth: 140, ...fieldSx }} />
                    <TextField size='small' label={isAr ? 'التحكم' : 'Control'} value={h.control} onChange={e => updateHazard(idx, 'control', e.target.value)} sx={{ minWidth: 140, ...fieldSx }} />
                    <TextField size='small' label={isAr ? 'الشدة' : 'Severity'} value={h.severity} onChange={e => updateHazard(idx, 'severity', e.target.value)} sx={{ minWidth: 100, ...fieldSx }} />
                  </Box>
                  <IconButton size='small' color='error' onClick={() => removeHazard(idx)} sx={{ mt: 0.5, flexShrink: 0 }}>
                    <X size={18} />
                  </IconButton>
                </Box>
              ))}
              <Button size='small' variant='outlined' startIcon={<Plus size={14} />} onClick={addHazard} sx={{ borderRadius: '8px', fontWeight: 600, textTransform: 'none' }}>
                {isAr ? 'إضافة خطر' : 'Add Hazard'}
              </Button>
            </Box>

            <SectionHeader icon='ri-checkbox-line' title={isAr ? 'شروط الدخول' : 'Entry Conditions'} subtitle={isAr ? 'إضافة شروط من القائمة المنسدلة أو كتابة شرط مخصص' : 'Add from predefined list or type a custom condition'} />
            <Box sx={{ mb: 3 }}>
              <Autocomplete
                options={CONFINED_SPACE_ENTRY_CONDITIONS}
                getOptionKey={opt => opt.value}
                getOptionLabel={opt => isAr ? opt.conditionAr : opt.condition}
                value={null}
                onChange={(_, opt) => {
                  if (opt) {
                    setEntryConditions(prev => [...prev, {
                      condition: opt.condition,
                      conditionAr: opt.conditionAr,
                      requirement: opt.requirement,
                      requirementAr: opt.requirementAr,
                      isRequired: true,
                      isMet: false,
                      notes: null
                    }])
                  }
                }}
                renderInput={params => <TextField {...params} size='small' label={isAr ? 'إضافة شرط من القائمة...' : 'Add from predefined conditions...'} sx={{ ...fieldSx, mb: 2 }} />}
              />
              {entryConditions.map((c, idx) => (
                <Box key={idx} sx={{ display: 'flex', gap: 1.5, mb: 2, p: 2, border: '1px solid', borderColor: 'divider', borderRadius: '12px', bgcolor: 'action.hover' }}>
                  <Box sx={{ flex: 1, display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'flex-start' }}>
                    <TextField size='small' label={isAr ? 'الشرط (EN)' : 'Condition (EN)'} value={c.condition} onChange={e => updateCondition(idx, 'condition', e.target.value)} sx={{ minWidth: 170, flex: 1, ...fieldSx }} />
                    <TextField size='small' label={isAr ? 'الشرط (AR)' : 'Condition (AR)'} value={c.conditionAr} onChange={e => updateCondition(idx, 'conditionAr', e.target.value)} sx={{ minWidth: 170, flex: 1, ...fieldSx }} dir='rtl' />
                    <TextField size='small' label={isAr ? 'المتطلب' : 'Requirement'} value={c.requirement} onChange={e => updateCondition(idx, 'requirement', e.target.value)} sx={{ minWidth: 200, flex: 1, ...fieldSx }} />
                    <FormControlLabel
                      control={<Switch size='small' checked={c.isMet} onChange={e => updateCondition(idx, 'isMet', e.target.checked)} />}
                      label={<Typography variant='caption' fontWeight={600} color={c.isMet ? 'success.main' : 'text.secondary'}>{isAr ? 'محقق' : 'Met'}</Typography>}
                      sx={{ ml: 0, mr: 0, alignSelf: 'center' }}
                    />
                  </Box>
                  <IconButton size='small' color='error' onClick={() => removeCondition(idx)} sx={{ mt: 0.5, flexShrink: 0 }}>
                    <X size={18} />
                  </IconButton>
                </Box>
              ))}
            </Box>
            <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
              <Button size='small' variant='outlined' startIcon={<Plus size={14} />} onClick={addCondition} sx={{ borderRadius: '8px', fontWeight: 600, textTransform: 'none' }}>
                {isAr ? 'إضافة شرط مخصص' : 'Add Custom Condition'}
              </Button>
            </Box>

            <SectionHeader icon='ri-shield-user-line' title={isAr ? 'معدات الوقاية الشخصية' : 'Required PPE'} subtitle={isAr ? 'اختيار معدات الوقاية المطلوبة من القائمة' : 'Select required PPE from the predefined list'} />
            <Box sx={{ mb: 4 }}>
              <Autocomplete
                multiple
                options={CONFINED_SPACE_PPE}
                getOptionKey={opt => opt.value}
                getOptionLabel={opt => isAr ? opt.labelAr : opt.label}
                value={CONFINED_SPACE_PPE.filter(p => requiredPpe.includes(p.value))}
                onChange={(_, selected) => setRequiredPpe(selected.map(p => p.value))}
                renderInput={params => <TextField {...params} size='small' label={isAr ? 'اختيار معدات الوقاية...' : 'Select required PPE...'} sx={fieldSx} />}
                renderTags={(selected, getTagProps) =>
                  selected.map((opt, idx) => {
                    const { key, ...tagProps } = getTagProps({ index: idx })

                    return <Chip key={key} size='small' label={isAr ? opt.labelAr : opt.label} {...tagProps} sx={{ borderRadius: '8px', fontWeight: 600 }} />
                  })
                }
              />
            </Box>

            <Divider sx={{ mb: 3 }} />

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
              <Button onClick={() => setOpen(false)} disabled={submitting} color='inherit' sx={{ borderRadius: '10px', fontWeight: 600, textTransform: 'none' }}>
                {isAr ? 'إلغاء' : 'Cancel'}
              </Button>
              <Button type='submit' variant='contained' disabled={submitting} startIcon={submitting ? <CircularProgress size={16} color='inherit' /> : <Save size={16} />} sx={{ borderRadius: '10px', fontWeight: 600, textTransform: 'none' }}>
                {submitting ? (isAr ? 'جاري الحفظ...' : 'Saving...') : (isAr ? 'حفظ التغييرات' : 'Save Changes')}
              </Button>
            </Box>
          </form>
        </Box>
      </DialogContent>
    </Dialog>
  )
}

export default EditPermitDialog
