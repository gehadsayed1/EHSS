'use client'

import { useEffect, useState } from 'react'

import {
  Dialog,
  DialogContent,
  Grid,
  TextField,
  Button,
  Box,
  Divider,
  Typography,
  Alert,
  CircularProgress,
  Switch,
  FormControlLabel,
  Autocomplete,
  Chip,
  IconButton,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Paper,
  MenuItem
} from '@mui/material'
import { Controller, useForm, useFieldArray } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'
import { useParams } from 'next/navigation'
import { ClipboardList } from 'lucide-react'

import {
  addWorkPermitsTemplate,
  updateWorkPermitsTemplate,
  getAllWorkPermitTypes
} from '@/services/operations-safety-services/workPermits'
import type { WorkPermitType, WorkPermitTemplate } from '@/services/operations-safety-services/workPermits'
import { useWorkPermitTranslations } from '@/hooks/useWorkPermitTranslations'

// ── Schema ────────────────────────────────────────────────────────────────────

const RequirementSchema = v.object({
  category: v.optional(v.string()),
  categoryAr: v.optional(v.string()),
  name: v.optional(v.string()),
  nameAr: v.optional(v.string()),
  displayOrder: v.optional(v.number())
})

const HazardRowSchema = v.object({
  name: v.optional(v.string()),
  source: v.optional(v.string()),
  severity: v.optional(v.string()),
  control: v.optional(v.string())
})

const EntryConditionSchema = v.object({
  condition: v.optional(v.string()),
  value: v.optional(v.string())
})

const TemplateSchema = v.object({
  id: v.optional(v.string()),
  name: v.pipe(v.string(), v.minLength(1, 'Name (EN) is required')),
  nameAr: v.pipe(v.string(), v.minLength(1, 'Name (AR) is required')),
  description: v.nullable(v.optional(v.string())),
  descriptionAr: v.nullable(v.optional(v.string())),
  permitTypeIds: v.array(v.number()),
  fd_ppe: v.array(v.string()),
  fd_oxygenLevel: v.optional(v.string()),
  fd_flammableGas: v.optional(v.string()),
  fd_toxicGas: v.optional(v.string()),
  fd_weldingType: v.optional(v.string()),
  fd_gasType: v.optional(v.string()),
  fd_fireWatchRequired: v.boolean(),
  fd_hazards: v.array(HazardRowSchema),
  fd_entryConditions: v.array(EntryConditionSchema),
  requirements: v.array(RequirementSchema),
  isActive: v.boolean()
})

type TemplateFormValues = v.InferOutput<typeof TemplateSchema>

export type ShowToastFn = (message: string, type?: 'success' | 'error' | 'info' | 'warning') => void

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  mode?: 'add' | 'edit'
  initialData?: WorkPermitTemplate | null
  onSuccess?: () => void
  showToast: ShowToastFn
}

// ── Severity levels ───────────────────────────────────────────────────────────

const SEVERITY_LEVELS = [
  { value: 'critical', icon: 'ri-skull-line', color: '#d32f2f', bgColor: '#ffebee' },
  { value: 'high', icon: 'ri-alarm-warning-line', color: '#e65100', bgColor: '#fff3e0' },
  { value: 'medium', icon: 'ri-error-warning-line', color: '#f57c00', bgColor: '#fff8e1' },
  { value: 'low', icon: 'ri-information-line', color: '#1976d2', bgColor: '#e3f2fd' },
  { value: 'negligible', icon: 'ri-checkbox-circle-line', color: '#388e3c', bgColor: '#e8f5e9' }
] as const

type SeverityValue = (typeof SEVERITY_LEVELS)[number]['value'] | string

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

const inlineSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '8px',
    '& fieldset': { borderColor: 'divider' },
    '&:hover fieldset': { borderColor: 'primary.light' },
    '&.Mui-focused fieldset': { borderColor: 'primary.main' }
  },
  '& .MuiOutlinedInput-input': { fontSize: '0.8rem', py: 0.75 }
}

// ── Section header ────────────────────────────────────────────────────────────

const SectionHeader = ({ icon, title, subtitle }: { icon: string; title: string; subtitle: string }) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 2,
      mb: 3,
      pb: 2,
      borderBottom: '1.5px solid',
      borderColor: 'divider'
    }}
  >
    <Box
      sx={{
        width: 38,
        height: 38,
        borderRadius: '12px',
        background: 'linear-gradient(135deg, var(--mui-palette-warning-light), var(--mui-palette-warning-dark))',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: '0 4px 12px rgba(var(--mui-palette-warning-mainChannel) / 0.3)'
      }}
    >
      <i className={icon} style={{ fontSize: 17, color: 'white' }} />
    </Box>
    <Box>
      <Typography variant='subtitle1' fontWeight={700} color='text.primary' sx={{ lineHeight: 1.2 }}>
        {title}
      </Typography>
      <Typography variant='caption' color='text.secondary'>
        {subtitle}
      </Typography>
    </Box>
  </Box>
)

// ── Helper: safely cast formData ──────────────────────────────────────────────

const asFd = (raw: unknown): Record<string, unknown> =>
  raw != null && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {}

const asStrArr = (v: unknown): string[] => (Array.isArray(v) ? (v as unknown[]).map(String) : [])

// ── Component ─────────────────────────────────────────────────────────────────

const WorkPermitsTemplatesForm = ({ open, setOpen, mode = 'add', initialData, onSuccess, showToast }: Props) => {
  const isEdit = mode === 'edit'
  const { lang } = useParams()
  const langValue = (Array.isArray(lang) ? lang[0] : lang) || 'en'
  const isAr = langValue === 'ar'
  const t = useWorkPermitTranslations()
  const ts = t?.settings?.templates
  const tc = t?.settings?.common

  const [allTypes, setAllTypes] = useState<WorkPermitType[]>([])
  const [typesLoading, setTypesLoading] = useState(false)
  const [ppeInput, setPpeInput] = useState('')

  const {
    control,
    handleSubmit,
    reset,
    setError,
    setValue,
    getValues,
    formState: { errors, isSubmitting }
  } = useForm<TemplateFormValues>({
    resolver: valibotResolver(TemplateSchema),
    defaultValues: {
      id: undefined,
      name: '',
      nameAr: '',
      description: '',
      descriptionAr: '',
      permitTypeIds: [],
      fd_ppe: [],
      fd_oxygenLevel: '',
      fd_flammableGas: '',
      fd_toxicGas: '',
      fd_weldingType: '',
      fd_gasType: '',
      fd_fireWatchRequired: false,
      fd_hazards: [],
      fd_entryConditions: [],
      requirements: [],
      isActive: true
    }
  })

  const { fields: reqFields, append: appendReq, remove: removeReq } = useFieldArray({ control, name: 'requirements' })
  const {
    fields: hazardFields,
    append: appendHazard,
    remove: removeHazard
  } = useFieldArray({ control, name: 'fd_hazards' })
  const {
    fields: condFields,
    append: appendCond,
    remove: removeCond
  } = useFieldArray({ control, name: 'fd_entryConditions' })

  useEffect(() => {
    if (open) {
      setTypesLoading(true)
      getAllWorkPermitTypes()
        .then(setAllTypes)
        .catch(() => setAllTypes([]))
        .finally(() => setTypesLoading(false))
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    setPpeInput('')
    if (isEdit && initialData) {
      const d = asFd(initialData.formData)
      const hazardsRaw = Array.isArray(d.hazards)
        ? (d.hazards as { name?: string; source?: string; severity?: string; control?: string }[])
        : []
      const condsRaw = Array.isArray(d.entryConditions)
        ? (d.entryConditions as { condition?: string; value?: string }[])
        : []
      reset({
        id: initialData.id,
        name: initialData.name ?? '',
        nameAr: initialData.nameAr ?? '',
        description: initialData.description ?? '',
        descriptionAr: initialData.descriptionAr ?? '',
        permitTypeIds: initialData.permitTypes?.map(pt => pt.id) ?? [],
        fd_ppe: asStrArr(d.ppe),
        fd_oxygenLevel: typeof d.oxygenLevel === 'string' ? d.oxygenLevel : '',
        fd_flammableGas: typeof d.flammableGas === 'string' ? d.flammableGas : '',
        fd_toxicGas: typeof d.toxicGas === 'string' ? d.toxicGas : '',
        fd_weldingType: typeof d.weldingType === 'string' ? d.weldingType : '',
        fd_gasType: typeof d.gasType === 'string' ? d.gasType : '',
        fd_fireWatchRequired: typeof d.fireWatchRequired === 'boolean' ? d.fireWatchRequired : false,
        fd_hazards: hazardsRaw.map(h => ({
          name: h.name ?? '',
          source: h.source ?? '',
          severity: h.severity ?? '',
          control: h.control ?? ''
        })),
        fd_entryConditions: condsRaw.map(c => ({ condition: c.condition ?? '', value: c.value ?? '' })),
        requirements:
          initialData.requirements?.map((r, i) => ({
            category: r.category ?? '',
            categoryAr: r.categoryAr ?? '',
            name: r.name ?? '',
            nameAr: r.nameAr ?? '',
            displayOrder: r.displayOrder ?? i + 1
          })) ?? [],
        isActive: initialData.isActive ?? true
      })
    } else {
      reset({
        id: undefined,
        name: '',
        nameAr: '',
        description: '',
        descriptionAr: '',
        permitTypeIds: [],
        fd_ppe: [],
        fd_oxygenLevel: '',
        fd_flammableGas: '',
        fd_toxicGas: '',
        fd_weldingType: '',
        fd_gasType: '',
        fd_fireWatchRequired: false,
        fd_hazards: [],
        fd_entryConditions: [],
        requirements: [],
        isActive: true
      })
    }
  }, [open, isEdit, initialData, reset])

  const handleClose = () => {
    if (!isSubmitting) setOpen(false)
  }

  const handleAddPpe = () => {
    const val = ppeInput.trim()
    if (!val) return
    const cur = getValues('fd_ppe')
    if (!cur.includes(val)) setValue('fd_ppe', [...cur, val])
    setPpeInput('')
  }

  const handleRemovePpe = (tag: string) =>
    setValue(
      'fd_ppe',
      getValues('fd_ppe').filter(p => p !== tag)
    )

  const onSubmit = async (data: TemplateFormValues) => {
    // Build formData object from structured fields (only include non-empty values)
    const formDataObj: Record<string, unknown> = {}
    if (data.fd_ppe.length > 0) formDataObj.ppe = data.fd_ppe
    if (data.fd_oxygenLevel?.trim()) formDataObj.oxygenLevel = data.fd_oxygenLevel.trim()
    if (data.fd_flammableGas?.trim()) formDataObj.flammableGas = data.fd_flammableGas.trim()
    if (data.fd_toxicGas?.trim()) formDataObj.toxicGas = data.fd_toxicGas.trim()
    if (data.fd_weldingType?.trim()) formDataObj.weldingType = data.fd_weldingType.trim()
    if (data.fd_gasType?.trim()) formDataObj.gasType = data.fd_gasType.trim()
    if (data.fd_fireWatchRequired) formDataObj.fireWatchRequired = true
    const hazards = data.fd_hazards.filter(h => h.name?.trim() || h.source?.trim())
    if (hazards.length > 0) formDataObj.hazards = hazards
    const conds = data.fd_entryConditions.filter(c => c.condition?.trim() || c.value?.trim())
    if (conds.length > 0) formDataObj.entryConditions = conds
    const formData = Object.keys(formDataObj).length > 0 ? formDataObj : null

    try {
      const payload = {
        name: data.name,
        nameAr: data.nameAr,
        description: data.description ?? null,
        descriptionAr: data.descriptionAr ?? null,
        permitTypeIds: data.permitTypeIds.length > 0 ? data.permitTypeIds : null,
        formData,
        requirements:
          data.requirements.length > 0
            ? data.requirements.map((r, i) => ({
                category: r.category ?? '',
                categoryAr: r.categoryAr ?? '',
                name: r.name ?? '',
                nameAr: r.nameAr ?? '',
                displayOrder: r.displayOrder ?? i + 1
              }))
            : null,
        isActive: data.isActive
      }
      if (isEdit) {
        const id = initialData?.id
        if (!id) return
        await updateWorkPermitsTemplate(id, { id, ...payload })
        showToast(ts?.editSuccess ?? 'Template updated successfully', 'success')
      } else {
        await addWorkPermitsTemplate(payload)
        showToast(ts?.addSuccess ?? 'Template added successfully', 'success')
      }
      onSuccess?.()
      handleClose()
    } catch {
      setError('root', { message: tc?.operationFailed ?? 'The operation failed, please try again' })
    }
  }

  return (
    <Dialog
      fullWidth
      open={open}
      onClose={handleClose}
      maxWidth='md'
      scroll='body'
      PaperProps={{ sx: { borderRadius: '16px', overflow: 'hidden', bgcolor: 'background.paper' } }}
    >
      {/* ── Dialog header ── */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2,
          p: 4,
          pb: 2,
          borderBottom: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Box
          sx={{
            width: 50,
            height: 50,
            borderRadius: '14px',
            background: 'linear-gradient(135deg, var(--mui-palette-warning-light), var(--mui-palette-warning-dark))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: '0 4px 12px rgba(var(--mui-palette-warning-mainChannel) / 0.35)'
          }}
        >
          <ClipboardList size={24} color='white' />
        </Box>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant='h5' fontWeight={700} sx={{ lineHeight: 1.2 }}>
            {isEdit ? (ts?.editTitle ?? 'Edit Work Permit Template') : (ts?.addTitle ?? 'Add Work Permit Template')}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }}>
            {ts?.listSubtitle ?? 'Fill in the details for the work permit template'}
          </Typography>
        </Box>
      </Box>

      <DialogContent sx={{ p: 0 }}>
        <Box sx={{ p: 4 }}>
          {errors.root && (
            <Alert severity='error' sx={{ mb: 3, borderRadius: '10px' }} onClose={() => setError('root', {})}>
              {errors.root.message}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            {/* ── Section 1: Basic Information ── */}
            <Box sx={{ mb: 4 }}>
              <SectionHeader
                icon='ri-file-text-line'
                title={ts?.sections?.basicInfoTitle ?? 'Basic Information'}
                subtitle={ts?.sections?.basicInfoSubtitle ?? 'Enter template name and description in both languages'}
              />
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='nameAr'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        dir='rtl'
                        label={ts?.fields?.nameAr ?? 'Name (Arabic)'}
                        error={!!errors.nameAr}
                        helperText={errors.nameAr?.message}
                        sx={fieldSx}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='name'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        dir='ltr'
                        label={ts?.fields?.nameEn ?? 'Name (English)'}
                        error={!!errors.name}
                        helperText={errors.name?.message}
                        sx={fieldSx}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Controller
                    name='descriptionAr'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        value={field.value ?? ''}
                        fullWidth
                        multiline
                        rows={2}
                        dir='rtl'
                        label={ts?.fields?.descriptionAr ?? 'Description (Arabic)'}
                        error={!!errors.descriptionAr}
                        helperText={errors.descriptionAr?.message}
                        sx={fieldSx}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Controller
                    name='description'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        value={field.value ?? ''}
                        fullWidth
                        multiline
                        rows={2}
                        dir='ltr'
                        label={ts?.fields?.descriptionEn ?? 'Description (English)'}
                        error={!!errors.description}
                        helperText={errors.description?.message}
                        sx={fieldSx}
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </Box>

            <Divider sx={{ mb: 4 }} />

            {/* ── Section 2: Permit Types ── */}
            <Box sx={{ mb: 4 }}>
              <SectionHeader
                icon='ri-price-tag-3-line'
                title={ts?.sections?.permitTypesTitle ?? 'Permit Types'}
                subtitle={ts?.sections?.permitTypesSubtitle ?? 'Associate this template with one or more permit types'}
              />
              <Controller
                name='permitTypeIds'
                control={control}
                render={({ field: { value, onChange } }) => (
                  <Autocomplete
                    multiple
                    loading={typesLoading}
                    options={allTypes}
                    getOptionKey={opt => opt.id}
                    getOptionLabel={opt => (isAr ? opt.nameAr : opt.name)}
                    value={allTypes.filter(tp => value.includes(tp.id))}
                    onChange={(_, newVal) => onChange(newVal.map(tp => tp.id))}
                    renderInput={params => (
                      <TextField
                        {...params}
                        fullWidth
                        label={ts?.fields?.permitTypes ?? 'Permit Types'}
                        placeholder={isAr ? 'اختر الأنواع...' : 'Select types...'}
                        sx={fieldSx}
                      />
                    )}
                    renderTags={(selected, getTagProps) =>
                      selected.map((opt, idx) => {
                        const { key, ...tagProps } = getTagProps({ index: idx })
                        return (
                          <Chip
                            key={key}
                            size='small'
                            label={isAr ? opt.nameAr : opt.name}
                            {...tagProps}
                            sx={{ borderRadius: '8px', fontWeight: 600 }}
                          />
                        )
                      })
                    }
                  />
                )}
              />
            </Box>

            <Divider sx={{ mb: 4 }} />

            {/* ── Section 3: Form Data (structured) ── */}
            <Box sx={{ mb: 4 }}>
              <SectionHeader
                icon='ri-shield-check-line'
                title={ts?.formData?.sectionTitle ?? 'Safety Form Data'}
                subtitle={
                  ts?.formData?.sectionSubtitle ??
                  'Structured permit-specific data: PPE, gas levels, hazards, entry conditions'
                }
              />

              {/* PPE — enter-to-add (matches HazardStepControls pattern) */}
              <Box sx={{ mb: 3 }}>
                <Typography
                  variant='caption'
                  fontWeight={700}
                  color='text.secondary'
                  sx={{
                    display: 'block',
                    mb: 0.75,
                    textTransform: 'uppercase',
                    letterSpacing: 0.5,
                    fontSize: '0.72rem'
                  }}
                >
                  {ts?.formData?.ppeLabel ?? 'Required PPE'}
                </Typography>
                <TextField
                  fullWidth
                  label={ts?.formData?.ppePlaceholder ?? 'Type PPE item and press Enter to add'}
                  value={ppeInput}
                  onChange={e => setPpeInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleAddPpe()
                    }
                  }}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <i className='ri-hard-hat-line' style={{ marginInlineEnd: 8, fontSize: 15, opacity: 0.45 }} />
                      )
                    }
                  }}
                  sx={fieldSx}
                />
                <Controller
                  name='fd_ppe'
                  control={control}
                  render={({ field }) => (
                    <>
                      {field.value.length > 0 && (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 1.5 }}>
                          {field.value.map(tag => (
                            <Chip
                              key={tag}
                              label={tag}
                              size='small'
                              variant='outlined'
                              onDelete={() => handleRemovePpe(tag)}
                              sx={{ borderRadius: '8px', fontWeight: 600, fontSize: '0.78rem' }}
                            />
                          ))}
                        </Box>
                      )}
                    </>
                  )}
                />
              </Box>

              {/* Gas / Measurement Levels */}
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Controller
                    name='fd_oxygenLevel'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        value={field.value ?? ''}
                        fullWidth
                        label={ts?.formData?.oxygenLevel ?? 'Oxygen Level'}
                        placeholder='19.5-23%'
                        sx={fieldSx}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Controller
                    name='fd_flammableGas'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        value={field.value ?? ''}
                        fullWidth
                        label={ts?.formData?.flammableGas ?? 'Flammable Gas Limit'}
                        placeholder='<10% LEL'
                        sx={fieldSx}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Controller
                    name='fd_toxicGas'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        value={field.value ?? ''}
                        fullWidth
                        label={ts?.formData?.toxicGas ?? 'Toxic Gas Limit'}
                        placeholder='< PEL'
                        sx={fieldSx}
                      />
                    )}
                  />
                </Grid>
              </Grid>

              {/* Hot Work fields */}
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Controller
                    name='fd_weldingType'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        value={field.value ?? ''}
                        fullWidth
                        label={ts?.formData?.weldingType ?? 'Welding Type'}
                        sx={fieldSx}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Controller
                    name='fd_gasType'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        value={field.value ?? ''}
                        fullWidth
                        label={ts?.formData?.gasType ?? 'Gas Type'}
                        sx={fieldSx}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }} sx={{ display: 'flex', alignItems: 'center' }}>
                  <Controller
                    name='fd_fireWatchRequired'
                    control={control}
                    render={({ field }) => (
                      <FormControlLabel
                        label={
                          <Typography variant='body2' fontWeight={600} color='text.secondary'>
                            {ts?.formData?.fireWatchRequired ?? 'Fire Watch Required'}
                          </Typography>
                        }
                        control={
                          <Switch
                            {...field}
                            checked={field.value}
                            onChange={e => field.onChange(e.target.checked)}
                            color='warning'
                            sx={{ transform: 'scale(1.1)', mr: 1 }}
                          />
                        }
                        sx={{ ml: 0 }}
                      />
                    )}
                  />
                </Grid>
              </Grid>

              {/* Hazards table */}
              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                  <Typography
                    variant='caption'
                    fontWeight={700}
                    color='text.secondary'
                    sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.72rem' }}
                  >
                    {ts?.formData?.hazardsLabel ?? 'Hazards'}
                  </Typography>
                  <Button
                    type='button'
                    size='small'
                    variant='outlined'
                    color='warning'
                    startIcon={<i className='ri-add-line' />}
                    onClick={() => appendHazard({ name: '', source: '', severity: '', control: '' })}
                    sx={{ borderRadius: '8px', fontWeight: 600, textTransform: 'none', fontSize: '0.78rem' }}
                  >
                    {ts?.formData?.addHazard ?? 'Add Hazard'}
                  </Button>
                </Box>
                {hazardFields.length > 0 && (
                  <Paper
                    elevation={0}
                    sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '12px', overflow: 'hidden' }}
                  >
                    <Table size='small'>
                      <TableHead>
                        <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
                          {[
                            ts?.formData?.hazardName ?? 'Hazard',
                            ts?.formData?.hazardSource ?? 'Source',
                            ts?.formData?.hazardSeverity ?? 'Severity',
                            ts?.formData?.hazardControl ?? 'Control'
                          ].map(col => (
                            <TableCell
                              key={col}
                              sx={{
                                fontWeight: 700,
                                fontSize: '0.7rem',
                                textTransform: 'uppercase',
                                letterSpacing: 0.5,
                                color: 'text.secondary',
                                py: 1,
                                px: 1
                              }}
                            >
                              {col}
                            </TableCell>
                          ))}
                          <TableCell sx={{ width: 40, py: 1, px: 0.5 }} />
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {hazardFields.map((hf, idx) => (
                          <TableRow key={hf.id} hover>
                            {/* Hazard name */}
                            <TableCell sx={{ py: 0.75, px: 1 }}>
                              <Controller
                                name={`fd_hazards.${idx}.name`}
                                control={control}
                                render={({ field }) => (
                                  <TextField
                                    {...field}
                                    value={field.value ?? ''}
                                    size='small'
                                    fullWidth
                                    sx={inlineSx}
                                  />
                                )}
                              />
                            </TableCell>
                            {/* Source */}
                            <TableCell sx={{ py: 0.75, px: 1 }}>
                              <Controller
                                name={`fd_hazards.${idx}.source`}
                                control={control}
                                render={({ field }) => (
                                  <TextField
                                    {...field}
                                    value={field.value ?? ''}
                                    size='small'
                                    fullWidth
                                    sx={inlineSx}
                                  />
                                )}
                              />
                            </TableCell>
                            {/* Severity — icon dropdown */}
                            <TableCell sx={{ py: 0.75, px: 1, minWidth: 140 }}>
                              <Controller
                                name={`fd_hazards.${idx}.severity`}
                                control={control}
                                render={({ field }) => {
                                  const sel = SEVERITY_LEVELS.find(s => s.value === field.value)
                                  return (
                                    <TextField
                                      select
                                      size='small'
                                      fullWidth
                                      value={field.value ?? ''}
                                      onChange={field.onChange}
                                      sx={{
                                        ...inlineSx,
                                        '& .MuiSelect-select': {
                                          display: 'flex !important',
                                          alignItems: 'center',
                                          gap: '6px',
                                          py: '6px !important'
                                        }
                                      }}
                                      SelectProps={{
                                        renderValue: () =>
                                          sel ? (
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                                              <Box
                                                sx={{
                                                  width: 20,
                                                  height: 20,
                                                  borderRadius: '50%',
                                                  bgcolor: sel.bgColor,
                                                  display: 'flex',
                                                  alignItems: 'center',
                                                  justifyContent: 'center',
                                                  flexShrink: 0
                                                }}
                                              >
                                                <i className={sel.icon} style={{ fontSize: 11, color: sel.color }} />
                                              </Box>
                                              <Typography
                                                sx={{
                                                  color: sel.color,
                                                  fontSize: '0.75rem',
                                                  fontWeight: 700,
                                                  lineHeight: 1
                                                }}
                                              >
                                                {ts?.formData?.[`severity_${sel.value}` as keyof typeof ts.formData] ??
                                                  sel.value}
                                              </Typography>
                                            </Box>
                                          ) : (
                                            <Typography sx={{ fontSize: '0.75rem', color: 'text.disabled' }}>
                                              —
                                            </Typography>
                                          )
                                      }}
                                    >
                                      {SEVERITY_LEVELS.map(s => (
                                        <MenuItem
                                          key={s.value}
                                          value={s.value}
                                          sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 1.5,
                                            px: 2,
                                            py: 1,
                                            bgcolor: field.value === s.value ? s.bgColor : 'transparent',
                                            '&:hover': { bgcolor: s.bgColor },
                                            '&.Mui-selected': { bgcolor: `${s.bgColor} !important` },
                                            '&.Mui-selected:hover': { bgcolor: `${s.bgColor} !important` }
                                          }}
                                        >
                                          <Box
                                            sx={{
                                              width: 28,
                                              height: 28,
                                              borderRadius: '50%',
                                              bgcolor: s.bgColor,
                                              flexShrink: 0,
                                              display: 'flex',
                                              alignItems: 'center',
                                              justifyContent: 'center',
                                              boxShadow: `0 1px 4px ${s.color}44`
                                            }}
                                          >
                                            <i className={s.icon} style={{ fontSize: 14, color: s.color }} />
                                          </Box>
                                          <Typography variant='body2' fontWeight={700} sx={{ color: s.color }}>
                                            {ts?.formData?.[`severity_${s.value}` as keyof typeof ts.formData] ??
                                              s.value}
                                          </Typography>
                                        </MenuItem>
                                      ))}
                                    </TextField>
                                  )
                                }}
                              />
                            </TableCell>
                            {/* Control measure */}
                            <TableCell sx={{ py: 0.75, px: 1 }}>
                              <Controller
                                name={`fd_hazards.${idx}.control`}
                                control={control}
                                render={({ field }) => (
                                  <TextField
                                    {...field}
                                    value={field.value ?? ''}
                                    size='small'
                                    fullWidth
                                    sx={inlineSx}
                                  />
                                )}
                              />
                            </TableCell>
                            <TableCell sx={{ py: 0.75, px: 0.5 }} align='center'>
                              <IconButton size='small' color='error' onClick={() => removeHazard(idx)}>
                                <i className='ri-delete-bin-line' style={{ fontSize: 14 }} />
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </Paper>
                )}
              </Box>

              {/* Entry Conditions table */}
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                  <Typography
                    variant='caption'
                    fontWeight={700}
                    color='text.secondary'
                    sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.72rem' }}
                  >
                    {ts?.formData?.entryConditionsLabel ?? 'Entry Conditions'}
                  </Typography>
                  <Button
                    type='button'
                    size='small'
                    variant='outlined'
                    color='warning'
                    startIcon={<i className='ri-add-line' />}
                    onClick={() => appendCond({ condition: '', value: '' })}
                    sx={{ borderRadius: '8px', fontWeight: 600, textTransform: 'none', fontSize: '0.78rem' }}
                  >
                    {ts?.formData?.addCondition ?? 'Add Condition'}
                  </Button>
                </Box>
                {condFields.length > 0 && (
                  <Paper
                    elevation={0}
                    sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '12px', overflow: 'hidden' }}
                  >
                    <Table size='small'>
                      <TableHead>
                        <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
                          <TableCell
                            sx={{
                              fontWeight: 700,
                              fontSize: '0.7rem',
                              textTransform: 'uppercase',
                              letterSpacing: 0.5,
                              color: 'text.secondary',
                              py: 1,
                              px: 1
                            }}
                          >
                            {ts?.formData?.conditionLabel ?? 'Condition'}
                          </TableCell>
                          <TableCell
                            sx={{
                              fontWeight: 700,
                              fontSize: '0.7rem',
                              textTransform: 'uppercase',
                              letterSpacing: 0.5,
                              color: 'text.secondary',
                              py: 1,
                              px: 1
                            }}
                          >
                            {ts?.formData?.conditionValue ?? 'Value'}
                          </TableCell>
                          <TableCell sx={{ width: 40, py: 1, px: 0.5 }} />
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {condFields.map((cf, idx) => (
                          <TableRow key={cf.id} hover>
                            <TableCell sx={{ py: 0.75, px: 1 }}>
                              <Controller
                                name={`fd_entryConditions.${idx}.condition`}
                                control={control}
                                render={({ field }) => (
                                  <TextField
                                    {...field}
                                    value={field.value ?? ''}
                                    size='small'
                                    fullWidth
                                    sx={inlineSx}
                                  />
                                )}
                              />
                            </TableCell>
                            <TableCell sx={{ py: 0.75, px: 1 }}>
                              <Controller
                                name={`fd_entryConditions.${idx}.value`}
                                control={control}
                                render={({ field }) => (
                                  <TextField
                                    {...field}
                                    value={field.value ?? ''}
                                    size='small'
                                    fullWidth
                                    sx={inlineSx}
                                  />
                                )}
                              />
                            </TableCell>
                            <TableCell sx={{ py: 0.75, px: 0.5 }} align='center'>
                              <IconButton size='small' color='error' onClick={() => removeCond(idx)}>
                                <i className='ri-delete-bin-line' style={{ fontSize: 14 }} />
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </Paper>
                )}
              </Box>
            </Box>

            <Divider sx={{ mb: 4 }} />

            {/* ── Section 4: Safety Requirements ── */}
            <Box sx={{ mb: 4 }}>
              <SectionHeader
                icon='ri-list-check'
                title={ts?.sections?.requirementsTitle ?? 'Safety Requirements'}
                subtitle={ts?.sections?.requirementsSubtitle ?? 'Define the safety checklist items for this template'}
              />

              {reqFields.length === 0 ? (
                <Box
                  sx={{
                    textAlign: 'center',
                    py: 4,
                    px: 3,
                    borderRadius: '12px',
                    border: '2px dashed',
                    borderColor: 'divider',
                    mb: 2
                  }}
                >
                  <i className='ri-list-check' style={{ fontSize: 32, opacity: 0.3 }} />
                  <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>
                    {ts?.requirements?.noRequirements ?? 'No requirements added yet'}
                  </Typography>
                  <Typography variant='caption' color='text.disabled'>
                    {ts?.requirements?.addFirst ?? 'Add your first requirement'}
                  </Typography>
                </Box>
              ) : (
                <Paper
                  elevation={0}
                  sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '12px', overflow: 'hidden', mb: 2 }}
                >
                  <Table size='small'>
                    <TableHead>
                      <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
                        <TableCell
                          sx={{
                            fontWeight: 700,
                            fontSize: '0.7rem',
                            textTransform: 'uppercase',
                            letterSpacing: 0.5,
                            color: 'text.secondary',
                            py: 1,
                            px: 1.5,
                            width: 36
                          }}
                        >
                          #
                        </TableCell>
                        <TableCell
                          sx={{
                            fontWeight: 700,
                            fontSize: '0.7rem',
                            textTransform: 'uppercase',
                            letterSpacing: 0.5,
                            color: 'text.secondary',
                            py: 1,
                            px: 1
                          }}
                        >
                          {ts?.requirements?.categoryAr ?? 'Category (AR)'}
                        </TableCell>
                        <TableCell
                          sx={{
                            fontWeight: 700,
                            fontSize: '0.7rem',
                            textTransform: 'uppercase',
                            letterSpacing: 0.5,
                            color: 'text.secondary',
                            py: 1,
                            px: 1
                          }}
                        >
                          {ts?.requirements?.categoryEn ?? 'Category (EN)'}
                        </TableCell>
                        <TableCell
                          sx={{
                            fontWeight: 700,
                            fontSize: '0.7rem',
                            textTransform: 'uppercase',
                            letterSpacing: 0.5,
                            color: 'text.secondary',
                            py: 1,
                            px: 1
                          }}
                        >
                          {ts?.requirements?.nameAr ?? 'Name (AR)'}
                        </TableCell>
                        <TableCell
                          sx={{
                            fontWeight: 700,
                            fontSize: '0.7rem',
                            textTransform: 'uppercase',
                            letterSpacing: 0.5,
                            color: 'text.secondary',
                            py: 1,
                            px: 1
                          }}
                        >
                          {ts?.requirements?.nameEn ?? 'Name (EN)'}
                        </TableCell>
                        <TableCell
                          sx={{
                            fontWeight: 700,
                            fontSize: '0.7rem',
                            textTransform: 'uppercase',
                            letterSpacing: 0.5,
                            color: 'text.secondary',
                            py: 1,
                            px: 1,
                            width: 88
                          }}
                        >
                          {ts?.requirements?.displayOrder ?? 'Order'}
                        </TableCell>
                        <TableCell sx={{ width: 44, py: 1, px: 0.5 }} />
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {reqFields.map((rf, idx) => (
                        <TableRow key={rf.id} hover>
                          <TableCell sx={{ py: 0.75, px: 1.5, color: 'text.secondary', fontSize: '0.8rem' }}>
                            {idx + 1}
                          </TableCell>
                          {(['categoryAr', 'category', 'nameAr', 'name'] as const).map(f => (
                            <TableCell key={f} sx={{ py: 0.75, px: 1 }}>
                              <Controller
                                name={`requirements.${idx}.${f}`}
                                control={control}
                                render={({ field }) => (
                                  <TextField
                                    {...field}
                                    value={field.value ?? ''}
                                    size='small'
                                    fullWidth
                                    dir={f.endsWith('Ar') ? 'rtl' : 'ltr'}
                                    sx={inlineSx}
                                  />
                                )}
                              />
                            </TableCell>
                          ))}
                          <TableCell sx={{ py: 0.75, px: 1 }}>
                            <Controller
                              name={`requirements.${idx}.displayOrder`}
                              control={control}
                              render={({ field }) => (
                                <TextField
                                  {...field}
                                  value={field.value ?? idx + 1}
                                  size='small'
                                  type='number'
                                  slotProps={{
                                    htmlInput: { min: 1, style: { textAlign: 'center', padding: '6px 8px' } }
                                  }}
                                  onChange={e => field.onChange(Number(e.target.value))}
                                  sx={{
                                    minWidth: 72,
                                    ...inlineSx,
                                    '& .MuiOutlinedInput-input': {
                                      fontSize: '0.875rem',
                                      fontWeight: 600,
                                      py: 0.75
                                    }
                                  }}
                                />
                              )}
                            />
                          </TableCell>
                          <TableCell sx={{ py: 0.75, px: 0.5 }} align='center'>
                            <IconButton
                              size='small'
                              color='error'
                              onClick={() => removeReq(idx)}
                              title={ts?.requirements?.removeRow ?? 'Remove'}
                            >
                              <i className='ri-delete-bin-line' style={{ fontSize: 14 }} />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Paper>
              )}

              <Button
                type='button'
                variant='outlined'
                color='warning'
                size='small'
                startIcon={<i className='ri-add-line' />}
                onClick={() =>
                  appendReq({ category: '', categoryAr: '', name: '', nameAr: '', displayOrder: reqFields.length + 1 })
                }
                sx={{ borderRadius: '8px', fontWeight: 600, textTransform: 'none' }}
              >
                {ts?.requirements?.addRow ?? 'Add Requirement'}
              </Button>
            </Box>

            {/* ── Active status (edit mode only) ── */}
            {isEdit && (
              <>
                <Divider sx={{ mb: 4 }} />
                <Box sx={{ mb: 4 }}>
                  <Controller
                    name='isActive'
                    control={control}
                    render={({ field }) => (
                      <FormControlLabel
                        labelPlacement='start'
                        label={
                          <Typography variant='body2' fontWeight={600} color='text.secondary'>
                            {ts?.fields?.isActive ?? 'Active Status'}
                          </Typography>
                        }
                        control={
                          <Switch
                            {...field}
                            checked={field.value}
                            onChange={e => field.onChange(e.target.checked)}
                            color='warning'
                            sx={{ transform: 'scale(1.1)', ml: 1 }}
                          />
                        }
                        sx={{ ml: 0, gap: 1 }}
                      />
                    )}
                  />
                </Box>
              </>
            )}

            <Divider sx={{ mb: 3 }} />

            {/* ── Actions ── */}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
              <Button
                type='button'
                variant='outlined'
                color='secondary'
                onClick={handleClose}
                disabled={isSubmitting}
                sx={{ borderRadius: '10px', px: 3, py: 1.5, fontWeight: 600 }}
              >
                {tc?.cancel ?? 'Cancel'}
              </Button>
              <Button
                type='submit'
                variant='contained'
                color='warning'
                disabled={isSubmitting}
                startIcon={
                  isSubmitting ? <CircularProgress size={16} color='inherit' /> : <i className='ri-save-line' />
                }
                sx={{ borderRadius: '10px', px: 4, py: 1.5, fontWeight: 600 }}
              >
                {isSubmitting ? (tc?.saving ?? 'Saving...') : (tc?.save ?? 'Save')}
              </Button>
            </Box>
          </form>
        </Box>
      </DialogContent>
    </Dialog>
  )
}

export default WorkPermitsTemplatesForm
