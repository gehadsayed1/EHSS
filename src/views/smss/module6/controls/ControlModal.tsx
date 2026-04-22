'use client'

import { useState, useEffect, useCallback } from 'react'
import Modal from '@mui/material/Modal'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Alert from '@mui/material/Alert'
import TextField from '@mui/material/TextField'
import Autocomplete from '@mui/material/Autocomplete'
import Grid from '@mui/material/Grid'
import Stepper from '@mui/material/Stepper'
import Step from '@mui/material/Step'
import StepLabel from '@mui/material/StepLabel'
import { useTheme } from '@mui/material/styles'
import { getRiskLookup } from '@/services/riskLookupCache'
import type { RiskListItemDTO } from '@/services/riskService'
import type { User } from '@/services/usersService'
import type { Department } from '@/server/queries/lookupQueries'
import { CONTROL_TYPES } from '@/constants/controlTypes'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import { createControlAction, updateControlAction } from '@/server/actions/controlActions'
import { invalidateControlsCache } from '@/services/controlService'
import type { ControlItem, ControlCreatePayload, ControlUpdatePayload } from '@/services/controlService'
import ModalHeader from '../list/components/ModalHeader'
import ModalFooter from '../list/components/ModalFooter'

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
      mb: 3,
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

// ── Form state ────────────────────────────────────────────────────────────────
interface ControlFormState {
  riskRegisterId: string
  controlType: number
  description: string
  descriptionAr: string
  responsibleUserId: string
  responsibleDepartmentId: string
  startDate: string
  dueDate: string
  verificationMethod: string
  verificationMethodAr: string
}

const emptyForm = (): ControlFormState => ({
  riskRegisterId: '',
  controlType: 0,
  description: '',
  descriptionAr: '',
  responsibleUserId: '',
  responsibleDepartmentId: '',
  startDate: '',
  dueDate: '',
  verificationMethod: '',
  verificationMethodAr: ''
})

const hydrateForm = (item: ControlItem): ControlFormState => ({
  riskRegisterId: item.riskRegisterId ?? '',
  controlType: item.controlType ?? 0,
  description: item.description ?? '',
  descriptionAr: item.descriptionAr ?? '',
  responsibleUserId: item.responsibleUserId ?? '',
  responsibleDepartmentId: item.responsibleDepartmentId ?? '',
  startDate: item.startDate ? item.startDate.split('T')[0] : '',
  dueDate: item.dueDate ? item.dueDate.split('T')[0] : '',
  verificationMethod: item.verificationMethod ?? '',
  verificationMethodAr: item.verificationMethodAr ?? ''
})

// ── Props ─────────────────────────────────────────────────────────────────────
type Props = {
  open: boolean
  editItem?: ControlItem | null
  defaultRiskId?: string
  onClose: () => void
  onSuccess: (item: ControlItem) => void
  ssrUsers?: User[]
  ssrDepartments?: Department[]
}

const ControlModal = ({
  open,
  editItem,
  defaultRiskId,
  onClose,
  onSuccess,
  ssrUsers = [],
  ssrDepartments = []
}: Props) => {
  const isEdit = !!editItem
  const t = useRiskTranslations()
  const c = t?.controls
  const m = c?.modal
  const mf = m?.fields
  const ms = m?.sections
  const theme = useTheme()

  const [step, setStep] = useState(0)
  const [form, setForm] = useState<ControlFormState>(emptyForm())
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [risks, setRisks] = useState<RiskListItemDTO[]>([])
  const [risksLoading, setRisksLoading] = useState(false)

  const users = ssrUsers
  const departments = ssrDepartments

  useEffect(() => {
    if (open) {
      setStep(0)
      setError(null)
      const base = editItem ? hydrateForm(editItem) : emptyForm()
      if (!editItem && defaultRiskId) base.riskRegisterId = defaultRiskId
      setForm(base)
    }
  }, [open, editItem, defaultRiskId])

  useEffect(() => {
    if (!open || risks.length > 0) return
    setRisksLoading(true)
    getRiskLookup()
      .then(r => setRisks(r ?? []))
      .catch(() => {})
      .finally(() => setRisksLoading(false))
  }, [open])

  const patch = useCallback((partial: Partial<ControlFormState>) => {
    setForm(prev => ({ ...prev, ...partial }))
  }, [])

  const STEPS = [
    m?.steps?.classification ?? 'Classification',
    m?.steps?.descriptionResponsibility ?? 'Description & Responsibility',
    m?.steps?.verificationReview ?? 'Verification & Review'
  ]

  const validateStep = (s: number): string | null => {
    if (s === 0) {
      if (!form.riskRegisterId) return m?.riskRequired ?? 'Risk Register is required.'
      return null
    }
    if (s === 1) {
      if (!form.description.trim()) return m?.descriptionRequired ?? 'Description (EN) is required.'
      return null
    }
    return null
  }

  const validate = (): string | null => validateStep(0) ?? validateStep(1)

  const handleNext = () => {
    const err = validateStep(step)
    if (err) {
      setError(err)
      return
    }
    setError(null)
    setStep(s => s + 1)
  }

  const handleBack = () => {
    setError(null)
    if (step === 0) onClose()
    else setStep(s => s - 1)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const err = validate()
    if (err) {
      setError(err)
      return
    }
    setError(null)
    setSaving(true)
    try {
      let result: ControlItem
      if (isEdit && editItem) {
        const payload: ControlUpdatePayload = {
          id: editItem.id,
          description: form.description,
          descriptionAr: form.descriptionAr || undefined,
          responsibleUserId: form.responsibleUserId || undefined,
          responsibleDepartmentId: form.responsibleDepartmentId || undefined,
          dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null,
          verificationMethod: form.verificationMethod || undefined,
          verificationMethodAr: form.verificationMethodAr || undefined
        }
        const res = await updateControlAction(editItem.id, payload)
        if (!res.success || !res.data) throw new Error(res.error ?? 'Failed to update control')
        result = res.data
      } else {
        const payload: ControlCreatePayload = {
          riskRegisterId: form.riskRegisterId,
          controlType: form.controlType,
          description: form.description,
          descriptionAr: form.descriptionAr || undefined,
          responsibleUserId: form.responsibleUserId || undefined,
          responsibleDepartmentId: form.responsibleDepartmentId || undefined,
          startDate: form.startDate ? new Date(form.startDate).toISOString() : null,
          dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null,
          verificationMethod: form.verificationMethod || undefined,
          verificationMethodAr: form.verificationMethodAr || undefined
        }
        const res = await createControlAction(payload)
        if (!res.success || !res.data) throw new Error(res.error ?? 'Failed to create control')
        result = res.data
      }
      invalidateControlsCache()
      onSuccess(result)
      onClose()
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || m?.saveFailed || 'Failed to save control.')
    } finally {
      setSaving(false)
    }
  }

  const selectedRisk = risks.find(r => r.id === form.riskRegisterId) ?? null
  const selectedUser = users.find(u => u.id === form.responsibleUserId) ?? null
  const selectedDept = departments.find(d => d.id === form.responsibleDepartmentId) ?? null

  // Build translated control type options using enums translations
  const ct = t?.enums?.controlType
  const translatedControlTypes = CONTROL_TYPES.map(item => ({
    ...item,
    displayName: ct?.[String(item.index)] ?? item.englishName,
    displayNameAr: item.arabicName
  }))
  const selectedControlType =
    translatedControlTypes.find(ct => ct.index === form.controlType) ?? translatedControlTypes[0]

  const renderStep = () => {
    if (step === 0)
      return (
        <Box>
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 52,
                height: 52,
                borderRadius: '14px',
                bgcolor: 'primary.lighter',
                mb: 2
              }}
            >
              <i className='ri-links-line' style={{ fontSize: 26, color: 'var(--mui-palette-primary-main)' }} />
            </Box>
            <Typography variant='h5' fontWeight={700} gutterBottom>
              {ms?.riskClassification ?? 'Risk & Control Classification'}
            </Typography>
            <Typography variant='body1' color='text.secondary' sx={{ maxWidth: 480, mx: 'auto' }}>
              {isEdit
                ? (m?.editingSubtitle ?? 'Editing {number}').replace('{number}', editItem?.controlNumber ?? '')
                : (m?.newSubtitle ?? 'Link to a risk and select the control hierarchy level')}
            </Typography>
          </Box>
          <SectionHeader
            icon='ri-links-line'
            color='primary'
            title={ms?.riskClassification ?? 'Risk & Control Classification'}
            subtitle='Link to a risk and select the control hierarchy level'
          />
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 8 }}>
              <Autocomplete
                options={risks}
                loading={risksLoading}
                getOptionLabel={r => `${r.riskNumber} — ${r.title}`}
                isOptionEqualToValue={(o, v) => o.id === v.id}
                value={selectedRisk}
                disabled={isEdit}
                onChange={(_, v) => patch({ riskRegisterId: v?.id ?? '' })}
                renderOption={(props, r) => {
                  const { key, ...rest } = props
                  return (
                    <Box key={key} component='li' {...rest}>
                      <Box>
                        <Typography variant='body1' fontWeight={600}>
                          {r.riskNumber}
                        </Typography>
                        <Typography variant='body2' color='text.secondary' noWrap>
                          {r.title}
                        </Typography>
                        {r.titleAr && (
                          <Typography variant='caption' color='text.disabled' dir='rtl' display='block' noWrap>
                            {r.titleAr}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  )
                }}
                renderInput={p => (
                  <TextField
                    {...p}
                    label={mf?.riskRegister ?? 'Risk Register'}
                    required
                    placeholder={mf?.riskSearchPlaceholder ?? 'Search by risk number or title…'}
                    sx={fieldSx}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Autocomplete
                options={translatedControlTypes}
                getOptionLabel={ct => ct.displayName}
                isOptionEqualToValue={(o, v) => o.index === v.index}
                value={selectedControlType}
                disabled={isEdit}
                disableClearable
                onChange={(_, v) => v && patch({ controlType: v.index })}
                renderOption={(props, ct) => {
                  const { key, ...rest } = props
                  return (
                    <Box key={key} component='li' {...rest}>
                      <Box>
                        <Typography variant='body1'>{ct.displayName}</Typography>
                        <Typography variant='body2' color='text.secondary'>
                          {ct.displayNameAr}
                        </Typography>
                      </Box>
                    </Box>
                  )
                }}
                renderInput={p => <TextField {...p} label={mf?.controlType ?? 'Control Type'} sx={fieldSx} />}
              />
            </Grid>
          </Grid>
        </Box>
      )

    if (step === 1)
      return (
        <Box>
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 52,
                height: 52,
                borderRadius: '14px',
                bgcolor: 'warning.lighter',
                mb: 2
              }}
            >
              <i className='ri-file-text-line' style={{ fontSize: 26, color: 'var(--mui-palette-warning-main)' }} />
            </Box>
            <Typography variant='h5' fontWeight={700} gutterBottom>
              {ms?.description ?? 'Description & Responsibility'}
            </Typography>
            <Typography variant='body1' color='text.secondary' sx={{ maxWidth: 480, mx: 'auto' }}>
              Describe the control measure and assign responsibility
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box>
              <SectionHeader
                icon='ri-file-text-line'
                color='warning'
                title={ms?.description ?? 'Description'}
                subtitle='Describe the control measure in both languages'
              />
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    required
                    multiline
                    rows={2}
                    label={mf?.descriptionEn ?? 'Description (EN)'}
                    value={form.description}
                    onChange={e => patch({ description: e.target.value })}
                    placeholder={mf?.descriptionEnPlaceholder ?? 'Describe the control measure…'}
                    sx={fieldSx}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    multiline
                    rows={2}
                    label={mf?.descriptionAr ?? 'Description (AR)'}
                    value={form.descriptionAr}
                    onChange={e => patch({ descriptionAr: e.target.value })}
                    inputProps={{ dir: 'rtl' }}
                    sx={fieldSx}
                  />
                </Grid>
              </Grid>
            </Box>
            <Box>
              <SectionHeader
                icon='ri-user-settings-line'
                color='info'
                title={ms?.responsibilityTimeline ?? 'Responsibility & Timeline'}
                subtitle='Assign responsibility and set implementation dates'
              />
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Autocomplete
                    options={users}
                    getOptionLabel={u => (u as any).fullName ?? (u as any).userName ?? u.id}
                    isOptionEqualToValue={(o, v) => o.id === v.id}
                    value={selectedUser}
                    onChange={(_, v) => patch({ responsibleUserId: v?.id ?? '' })}
                    renderOption={(props, u) => {
                      const { key, ...rest } = props
                      return (
                        <Box key={key} component='li' {...rest}>
                          <Box>
                            <Typography variant='body1'>{(u as any).fullName ?? (u as any).userName}</Typography>
                            {(u as any).fullNameAr && (
                              <Typography variant='body2' color='text.secondary'>
                                {(u as any).fullNameAr}
                              </Typography>
                            )}
                            <Typography variant='caption' color='text.disabled' display='block'>
                              {u.email}
                            </Typography>
                          </Box>
                        </Box>
                      )
                    }}
                    renderInput={p => (
                      <TextField
                        {...p}
                        label={mf?.responsibleUser ?? 'Responsible User'}
                        placeholder={mf?.responsibleUserPlaceholder ?? 'Select responsible user'}
                        sx={fieldSx}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Autocomplete
                    options={departments}
                    getOptionLabel={d => d.name}
                    isOptionEqualToValue={(o, v) => o.id === v.id}
                    value={selectedDept}
                    onChange={(_, v) => patch({ responsibleDepartmentId: v?.id ?? '' })}
                    renderOption={(props, d) => {
                      const { key, ...rest } = props
                      return (
                        <Box key={key} component='li' {...rest}>
                          <Typography variant='body1'>{d.name}</Typography>
                          {d.description && (
                            <Typography variant='body2' color='text.secondary'>
                              {d.description}
                            </Typography>
                          )}
                        </Box>
                      )
                    }}
                    renderInput={p => (
                      <TextField
                        {...p}
                        label={mf?.responsibleDepartment ?? 'Responsible Department'}
                        placeholder={mf?.responsibleDepartmentPlaceholder ?? 'Select department'}
                        sx={fieldSx}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type='date'
                    label={mf?.startDate ?? 'Start Date'}
                    value={form.startDate}
                    onChange={e => patch({ startDate: e.target.value })}
                    InputLabelProps={{ shrink: true }}
                    disabled={isEdit}
                    sx={fieldSx}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type='date'
                    label={mf?.dueDate ?? 'Due Date'}
                    value={form.dueDate}
                    onChange={e => patch({ dueDate: e.target.value })}
                    InputLabelProps={{ shrink: true }}
                    sx={fieldSx}
                  />
                </Grid>
              </Grid>
            </Box>
          </Box>
        </Box>
      )

    // step === 2
    return (
      <Box>
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 52,
              height: 52,
              borderRadius: '14px',
              bgcolor: 'success.lighter',
              mb: 2
            }}
          >
            <i className='ri-checkbox-circle-line' style={{ fontSize: 26, color: 'var(--mui-palette-success-main)' }} />
          </Box>
          <Typography variant='h5' fontWeight={700} gutterBottom>
            {ms?.verificationMethod ?? 'Verification & Review'}
          </Typography>
          <Typography variant='body1' color='text.secondary' sx={{ maxWidth: 480, mx: 'auto' }}>
            How will this control measure be verified?
          </Typography>
        </Box>
        <SectionHeader
          icon='ri-checkbox-circle-line'
          color='success'
          title={ms?.verificationMethod ?? 'Verification Method'}
          subtitle='How will this control measure be verified?'
        />
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              multiline
              rows={3}
              label={mf?.verificationMethodEn ?? 'Verification Method (EN)'}
              value={form.verificationMethod}
              onChange={e => patch({ verificationMethod: e.target.value })}
              placeholder={mf?.verificationEnPlaceholder ?? 'How will this control be verified?'}
              sx={fieldSx}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              multiline
              rows={3}
              label={mf?.verificationMethodAr ?? 'Verification Method (AR)'}
              value={form.verificationMethodAr}
              onChange={e => patch({ verificationMethodAr: e.target.value })}
              inputProps={{ dir: 'rtl' }}
              sx={fieldSx}
            />
          </Grid>
        </Grid>
      </Box>
    )
  }

  return (
    <Modal open={open} onClose={saving ? undefined : onClose}>
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: { xs: '95%', sm: '90%', md: '85%', lg: '80%' },
          maxWidth: '1200px',
          height: '95vh',
          maxHeight: '95vh',
          bgcolor: 'background.paper',
          borderRadius: '14px',
          boxShadow:
            theme.palette.mode === 'dark'
              ? '0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.06)'
              : '0 24px 64px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.04)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <ModalHeader isEdit={isEdit} onClose={onClose} />

        {/* Stepper */}
        <Box
          sx={{
            px: 3,
            pt: 1.5,
            pb: 0.5,
            bgcolor:
              theme.palette.mode === 'dark'
                ? 'rgba(var(--mui-palette-background-defaultChannel) / 0.4)'
                : 'rgba(var(--mui-palette-background-defaultChannel) / 0.6)',
            borderBottom: '1px solid',
            borderColor: 'divider'
          }}
        >
          <Stepper
            activeStep={step}
            alternativeLabel
            sx={{
              '& .MuiStepLabel-label': { fontWeight: 600, fontSize: '0.8rem' },
              '& .MuiStepLabel-label.Mui-active': { fontWeight: 700, fontSize: '0.85rem' },
              '& .MuiStepConnector-line': { borderTopWidth: 2 },
              '& .MuiStepIcon-root': { fontSize: '1.4rem' },
              '& .MuiStepIcon-root.Mui-active': { color: 'primary.main', fontSize: '1.5rem' },
              '& .MuiStepIcon-root.Mui-completed': { color: 'success.main', fontSize: '1.4rem' }
            }}
          >
            {STEPS.map((label, i) => (
              <Step key={label} completed={step > i}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </Box>

        {/* Content */}
        <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', p: 2 }}>
          {error && (
            <Alert severity='error' onClose={() => setError(null)} sx={{ mb: 2, borderRadius: '14px' }}>
              {error}
            </Alert>
          )}
          <form onSubmit={handleSubmit}>{renderStep()}</form>
        </Box>

        <ModalFooter
          currentStep={step}
          steps={STEPS}
          isStepValid={() => validateStep(step) === null}
          loading={saving}
          onBack={handleBack}
          onNext={handleNext}
          onClose={onClose}
          onSubmit={handleSubmit}
          isEdit={isEdit}
        />
      </Box>
    </Modal>
  )
}

export default ControlModal
