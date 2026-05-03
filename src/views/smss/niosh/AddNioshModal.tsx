'use client'

import { useState, useEffect } from 'react'
import Modal from '@mui/material/Modal'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import CircularProgress from '@mui/material/CircularProgress'
import Alert from '@mui/material/Alert'
import Divider from '@mui/material/Divider'
import Tooltip from '@mui/material/Tooltip'
import InputAdornment from '@mui/material/InputAdornment'
import Stepper from '@mui/material/Stepper'
import Step from '@mui/material/Step'
import StepLabel from '@mui/material/StepLabel'
import { useDictionary } from '@/contexts/DictionaryContext'
import { useNioshForm } from './hooks/useNioshForm'
import NioshGuidanceCard from './NioshGuidanceCard'
import NioshResultCard from './NioshResultCard'
import { calculateNioshAction, calculateAndSaveNioshAction } from '@/server/actions/nioshActions'
import type { Department } from '@/server/queries/lookupQueries'
import type { User } from '@/services/usersService'

// ─── Wizard steps ─────────────────────────────────────────────────────────────
// Step 0: Task Information
// Step 1: Lifting Parameters
// Step 2: Calculate & Results

// ─── Props ────────────────────────────────────────────────────────────────────

interface AddNioshModalProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  departments?: Department[]
  users?: User[]
}

// ─── Shared sub-components ────────────────────────────────────────────────────

const FieldLabel = ({ label, required, tooltip }: { label: string; required?: boolean; tooltip?: string }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.75 }}>
    <Typography variant='caption' fontWeight={600} color='text.secondary' sx={{ fontSize: '0.78rem' }}>
      {label}
      {required && (
        <Typography component='span' color='error.main' sx={{ ml: 0.25 }}>
          {' *'}
        </Typography>
      )}
    </Typography>
    {tooltip && (
      <Tooltip title={tooltip} arrow placement='top'>
        <Box component='span' sx={{ display: 'inline-flex', cursor: 'help' }}>
          <i className='ri-information-line' style={{ fontSize: 13, opacity: 0.5 }} />
        </Box>
      </Tooltip>
    )}
  </Box>
)

const SectionHeader = ({ icon, label }: { icon: string; label: string }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
    <Box
      sx={{
        width: 28,
        height: 28,
        borderRadius: '8px',
        bgcolor: 'primary.lighter',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0
      }}
    >
      <i className={icon} style={{ fontSize: 14, color: 'var(--mui-palette-primary-main)' }} />
    </Box>
    <Typography variant='subtitle2' fontWeight={700} color='text.primary'>
      {label}
    </Typography>
  </Box>
)

// ─── Step 0: Task Information ─────────────────────────────────────────────────

const StepTaskInfo = ({
  formData,
  errors,
  isLoading,
  departments,
  users,
  handleInputChange,
  t
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  formData: any
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  errors: any
  isLoading: boolean
  departments: Department[]
  users: User[]
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  handleInputChange: (field: string) => (e: any) => void
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  t: any
}) => (
  <Grid container spacing={2}>
    <Grid size={{ xs: 12 }}>
      <FieldLabel label={t?.form?.fields?.taskName ?? 'Task Name'} required />
      <TextField
        fullWidth size='small'
        placeholder={t?.form?.placeholders?.taskName ?? 'e.g. Warehouse box lifting'}
        value={formData.taskName}
        onChange={handleInputChange('taskName')}
        error={!!errors.taskName}
        helperText={errors.taskName}
        disabled={isLoading}
        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
      />
    </Grid>
    <Grid size={{ xs: 12 }}>
      <FieldLabel label={t?.form?.fields?.taskDescription ?? 'Task Description'} />
      <TextField
        fullWidth size='small' multiline rows={2}
        placeholder={t?.form?.placeholders?.taskDescription ?? 'Describe the lifting task...'}
        value={formData.taskDescription}
        onChange={handleInputChange('taskDescription')}
        disabled={isLoading}
        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
      />
    </Grid>
    <Grid size={{ xs: 12, sm: 6 }}>
      <FieldLabel label={t?.form?.fields?.locationName ?? 'Location'} />
      <TextField
        fullWidth size='small'
        placeholder={t?.form?.placeholders?.locationName ?? 'e.g. Warehouse A'}
        value={formData.locationName}
        onChange={handleInputChange('locationName')}
        disabled={isLoading}
        InputProps={{
          startAdornment: (
            <InputAdornment position='start'>
              <i className='ri-map-pin-line' style={{ fontSize: 14, opacity: 0.45 }} />
            </InputAdornment>
          )
        }}
        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
      />
    </Grid>
    <Grid size={{ xs: 12, sm: 6 }}>
      <FieldLabel label={t?.form?.fields?.department ?? 'Department'} />
      <TextField
        select fullWidth size='small'
        value={formData.departmentId}
        onChange={handleInputChange('departmentId')}
        disabled={isLoading}
        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
      >
        <MenuItem value=''>
          <Typography variant='body2' color='text.secondary'>
            {t?.form?.placeholders?.selectDepartment ?? '— Select Department —'}
          </Typography>
        </MenuItem>
        {departments.map(d => (
          <MenuItem key={d.id} value={d.id}>{d.name}</MenuItem>
        ))}
      </TextField>
    </Grid>
    <Grid size={{ xs: 12, sm: 6 }}>
      <FieldLabel label={t?.form?.fields?.employee ?? 'Employee'} />
      <TextField
        select fullWidth size='small'
        value={formData.employeeId}
        onChange={handleInputChange('employeeId')}
        disabled={isLoading}
        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
      >
        <MenuItem value=''>
          <Typography variant='body2' color='text.secondary'>
            {t?.form?.placeholders?.selectEmployee ?? '— Select Employee —'}
          </Typography>
        </MenuItem>
        {users.map(u => (
          <MenuItem key={u.id} value={u.id}>{u.fullName}</MenuItem>
        ))}
      </TextField>
    </Grid>
    <Grid size={{ xs: 12, sm: 6 }}>
      <FieldLabel label={t?.form?.fields?.analyst ?? 'Analyst'} required />
      <TextField
        select fullWidth size='small'
        value={formData.analystUserId}
        onChange={handleInputChange('analystUserId')}
        disabled={isLoading}
        error={!!errors.analystUserId}
        helperText={errors.analystUserId}
        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
      >
        <MenuItem value=''>
          <Typography variant='body2' color='text.secondary'>
            {t?.form?.placeholders?.selectAnalyst ?? '— Select Analyst —'}
          </Typography>
        </MenuItem>
        {users.map(u => (
          <MenuItem key={u.id} value={u.id}>{u.fullName}</MenuItem>
        ))}
      </TextField>
    </Grid>
    <Grid size={{ xs: 12 }}>
      <FieldLabel label={t?.form?.fields?.notes ?? 'Notes'} />
      <TextField
        fullWidth size='small' multiline rows={2}
        placeholder={t?.form?.placeholders?.notes ?? 'Additional notes...'}
        value={formData.notes}
        onChange={handleInputChange('notes')}
        disabled={isLoading}
        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
      />
    </Grid>
  </Grid>
)

// ─── Step 1: Lifting Parameters ───────────────────────────────────────────────

const StepLiftingParams = ({
  formData,
  errors,
  isLoading,
  handleInputChange,
  t
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  formData: any
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  errors: any
  isLoading: boolean
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  handleInputChange: (field: string) => (e: any) => void
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  t: any
}) => {
  const unitLabel = formData.unitSystem === '0' ? 'cm / kg' : 'in / lb'
  const distUnit = unitLabel.split(' / ')[0]
  const weightUnit = unitLabel.split(' / ')[1]

  return (
    <Grid container spacing={2}>
      {/* Unit system */}
      <Grid size={{ xs: 12 }}>
        <FieldLabel label={t?.form?.fields?.unitSystem ?? 'Unit System'} />
        <TextField
          select size='small'
          value={formData.unitSystem}
          onChange={handleInputChange('unitSystem')}
          disabled={isLoading}
          sx={{ minWidth: 200, '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
        >
          <MenuItem value='0'>{t?.form?.unitOptions?.metric ?? 'Metric (cm / kg)'}</MenuItem>
          <MenuItem value='1'>{t?.form?.unitOptions?.imperial ?? 'Imperial (in / lb)'}</MenuItem>
        </TextField>
      </Grid>

      <Grid size={{ xs: 12 }}>
        <Divider sx={{ my: 0.5 }}>
          <Typography variant='caption' color='text.secondary' fontWeight={600} sx={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>
            {t?.form?.sections?.distances ?? 'Distances'}
          </Typography>
        </Divider>
      </Grid>

      {/* H */}
      <Grid size={{ xs: 12, sm: 6 }}>
        <FieldLabel
          label={t?.form?.fields?.h ?? 'H — Horizontal Distance'} required
          tooltip={t?.form?.tooltips?.h ?? 'Horizontal distance from midpoint between ankles to midpoint between hands'}
        />
        <TextField
          fullWidth size='small' type='number' placeholder='e.g. 30'
          value={formData.h} onChange={handleInputChange('h')}
          error={!!errors.h} helperText={errors.h} disabled={isLoading}
          InputProps={{ endAdornment: <InputAdornment position='end'>{distUnit}</InputAdornment> }}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
        />
      </Grid>

      {/* V */}
      <Grid size={{ xs: 12, sm: 6 }}>
        <FieldLabel
          label={t?.form?.fields?.v ?? 'V — Vertical Distance'} required
          tooltip={t?.form?.tooltips?.v ?? 'Vertical distance of hands from floor at origin of lift'}
        />
        <TextField
          fullWidth size='small' type='number' placeholder='e.g. 75'
          value={formData.v} onChange={handleInputChange('v')}
          error={!!errors.v} helperText={errors.v} disabled={isLoading}
          InputProps={{ endAdornment: <InputAdornment position='end'>{distUnit}</InputAdornment> }}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
        />
      </Grid>

      {/* D */}
      <Grid size={{ xs: 12, sm: 6 }}>
        <FieldLabel
          label={t?.form?.fields?.d ?? 'D — Vertical Travel Distance'} required
          tooltip={t?.form?.tooltips?.d ?? 'Vertical travel distance between origin and destination of lift'}
        />
        <TextField
          fullWidth size='small' type='number' placeholder='e.g. 50'
          value={formData.d} onChange={handleInputChange('d')}
          error={!!errors.d} helperText={errors.d} disabled={isLoading}
          InputProps={{ endAdornment: <InputAdornment position='end'>{distUnit}</InputAdornment> }}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
        />
      </Grid>

      {/* A */}
      <Grid size={{ xs: 12, sm: 6 }}>
        <FieldLabel
          label={t?.form?.fields?.a ?? 'A — Asymmetry Angle'} required
          tooltip={t?.form?.tooltips?.a ?? 'Angle of asymmetry (0°–135°)'}
        />
        <TextField
          fullWidth size='small' type='number' placeholder='e.g. 0'
          value={formData.a} onChange={handleInputChange('a')}
          error={!!errors.a} helperText={errors.a} disabled={isLoading}
          InputProps={{ endAdornment: <InputAdornment position='end'>°</InputAdornment> }}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
        />
      </Grid>

      <Grid size={{ xs: 12 }}>
        <Divider sx={{ my: 0.5 }}>
          <Typography variant='caption' color='text.secondary' fontWeight={600} sx={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>
            {t?.form?.sections?.conditions ?? 'Conditions'}
          </Typography>
        </Divider>
      </Grid>

      {/* F */}
      <Grid size={{ xs: 12, sm: 6 }}>
        <FieldLabel
          label={t?.form?.fields?.f ?? 'F — Lifting Frequency'} required
          tooltip={t?.form?.tooltips?.f ?? 'Average number of lifts per minute'}
        />
        <TextField
          fullWidth size='small' type='number' placeholder='e.g. 2'
          value={formData.f} onChange={handleInputChange('f')}
          error={!!errors.f} helperText={errors.f} disabled={isLoading}
          InputProps={{ endAdornment: <InputAdornment position='end'>{t?.form?.units?.liftsPerMin ?? 'lifts/min'}</InputAdornment> }}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
        />
      </Grid>

      {/* Duration */}
      <Grid size={{ xs: 12, sm: 6 }}>
        <FieldLabel
          label={t?.form?.fields?.duration ?? 'Duration'} required
          tooltip={t?.form?.tooltips?.duration ?? '1 = ≤1 hour, 2 = 1–2 hours, 3 = 2–8 hours'}
        />
        <TextField
          select fullWidth size='small'
          value={formData.duration} onChange={handleInputChange('duration')}
          error={!!errors.duration} helperText={errors.duration} disabled={isLoading}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
        >
          <MenuItem value='1'>{t?.form?.durationOptions?.short ?? '≤ 1 hour'}</MenuItem>
          <MenuItem value='2'>{t?.form?.durationOptions?.medium ?? '1 – 2 hours'}</MenuItem>
          <MenuItem value='3'>{t?.form?.durationOptions?.long ?? '2 – 8 hours'}</MenuItem>
        </TextField>
      </Grid>

      {/* Coupling */}
      <Grid size={{ xs: 12, sm: 6 }}>
        <FieldLabel
          label={t?.form?.fields?.coupling ?? 'Coupling Quality'}
          tooltip={t?.form?.tooltips?.coupling ?? 'Quality of hand-to-object coupling (grip)'}
        />
        <TextField
          select fullWidth size='small'
          value={formData.coupling} onChange={handleInputChange('coupling')}
          disabled={isLoading}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
        >
          <MenuItem value='1'>{t?.form?.couplingOptions?.good ?? 'Good'}</MenuItem>
          <MenuItem value='2'>{t?.form?.couplingOptions?.fair ?? 'Fair'}</MenuItem>
          <MenuItem value='3'>{t?.form?.couplingOptions?.poor ?? 'Poor'}</MenuItem>
        </TextField>
      </Grid>

      {/* Load Weight */}
      <Grid size={{ xs: 12, sm: 6 }}>
        <FieldLabel
          label={t?.form?.fields?.loadWeight ?? 'Load Weight'} required
          tooltip={t?.form?.tooltips?.loadWeight ?? 'Weight of the object being lifted'}
        />
        <TextField
          fullWidth size='small' type='number' placeholder='e.g. 20'
          value={formData.loadWeight} onChange={handleInputChange('loadWeight')}
          error={!!errors.loadWeight} helperText={errors.loadWeight} disabled={isLoading}
          InputProps={{ endAdornment: <InputAdornment position='end'>{weightUnit}</InputAdornment> }}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
        />
      </Grid>
    </Grid>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

const AddNioshModal = ({
  open,
  onClose,
  onSuccess,
  departments: ssrDepartments = [],
  users: ssrUsers = []
}: AddNioshModalProps) => {
  const dict = useDictionary()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const t = (dict as any)?.niosh

  // ── Wizard step state ──
  const [currentStep, setCurrentStep] = useState(0)

  // ── Async state ──
  const [calculating, setCalculating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  // ── Lookup data ──
  const [departments, setDepartments] = useState<Department[]>(ssrDepartments)
  const [users, setUsers] = useState<User[]>(ssrUsers)

  const {
    formData,
    errors,
    result,
    hasCalculated,
    handleInputChange,
    validate,
    getFinalPayload,
    setCalculationResult,
    resetForm
  } = useNioshForm()

  // Seed lookup data from SSR props
  useEffect(() => {
    if (ssrDepartments.length > 0) setDepartments(ssrDepartments)
    if (ssrUsers.length > 0) setUsers(ssrUsers)
  }, [ssrDepartments, ssrUsers])

  // Reset everything when modal opens
  useEffect(() => {
    if (open) {
      resetForm()
      setCurrentStep(0)
      setSubmitError(null)
    }
  }, [open, resetForm])

  const isLoading = calculating || saving

  // ── Step definitions ──
  const STEPS: string[] = [
    t?.form?.wizard?.stepTaskInfo ?? 'Task Info',
    t?.form?.wizard?.stepParameters ?? 'Parameters',
    t?.form?.wizard?.stepResults ?? 'Results'
  ]

  // ── Step 0 validation: taskName + analystUserId required ──
  const isStep0Valid = (): boolean =>
    formData.taskName.trim().length > 0 && formData.analystUserId.trim().length > 0

  // ── Step 1 validation: all numeric fields filled ──
  const isStep1Valid = (): boolean => {
    const required = ['h', 'v', 'd', 'a', 'f', 'loadWeight'] as const
    return required.every(k => {
      const v = formData[k]
      return v !== '' && !isNaN(parseFloat(v))
    })
  }

  const isCurrentStepValid = (): boolean => {
    if (currentStep === 0) return isStep0Valid()
    if (currentStep === 1) return isStep1Valid()
    return hasCalculated
  }

  // ── Navigation ──
  const handleNext = () => {
    if (currentStep === 0 && !isStep0Valid()) return
    if (currentStep === 1 && !isStep1Valid()) {
      validate() // surface field errors
      return
    }
    setSubmitError(null)
    setCurrentStep(s => s + 1)
  }

  const handleBack = () => {
    setSubmitError(null)
    setCurrentStep(s => s - 1)
  }

  // ── Calculate (step 2 action) ──
  // Do NOT call validate() here — validation already passed when the user
  // clicked Next on step 1. Calling it again on step 2 sets errors on fields
  // that are not visible, making the button appear to do nothing.
  const handleCalculate = async () => {
    setCalculating(true)
    setSubmitError(null)
    try {
      const payload = getFinalPayload()
      const res = await calculateNioshAction(payload)
      if (!res.success || !res.data) {
        throw new Error(res.error ?? t?.form?.calculateFailed ?? 'Calculation failed')
      }
      setCalculationResult(res.data)
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string; title?: string } } })?.response?.data?.message ||
        (err as { response?: { data?: { message?: string; title?: string } } })?.response?.data?.title ||
        (err instanceof Error ? err.message : 'An unexpected error occurred')
      setSubmitError(msg)
    } finally {
      setCalculating(false)
    }
  }

  // ── Save ──
  // Do NOT call validate() here — validation already passed on step 1 transition.
  const handleSave = async () => {
    setSaving(true)
    setSubmitError(null)
    try {
      const payload = getFinalPayload()
      const res = await calculateAndSaveNioshAction(payload)
      if (!res.success) {
        throw new Error(res.error ?? t?.form?.saveFailed ?? 'Failed to save analysis')
      }
      // savedAnalysisId === null means backend calculated but did NOT persist the record.
      // Treat this as a backend persistence failure — do not refresh the list.
      if (!res.data?.savedAnalysisId) {
        setSubmitError(
          t?.form?.saveNotPersisted ??
            'Analysis was calculated but could not be saved. Please try again or contact support.'
        )
        return
      }
      onSuccess()
      onClose()
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string; title?: string } } })?.response?.data?.message ||
        (err as { response?: { data?: { message?: string; title?: string } } })?.response?.data?.title ||
        (err instanceof Error ? err.message : 'An unexpected error occurred')
      setSubmitError(msg)
    } finally {
      setSaving(false)
    }
  }

  const isLastStep = currentStep === STEPS.length - 1

  return (
    <Modal open={open} onClose={isLoading ? undefined : onClose}>
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: { xs: '95%', sm: '92%', md: '88%', lg: '82%' },
          maxWidth: '1100px',
          height: '95vh',
          maxHeight: '95vh',
          bgcolor: 'background.paper',
          borderRadius: '14px',
          boxShadow: theme =>
            theme.palette.mode === 'dark'
              ? '0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.06)'
              : '0 24px 64px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.04)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* ── Header ── */}
        <Box
          sx={{
            px: 3,
            py: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid',
            borderColor: 'divider',
            flexShrink: 0,
            bgcolor: theme =>
              theme.palette.mode === 'dark'
                ? 'rgba(var(--mui-palette-background-defaultChannel) / 0.6)'
                : 'rgba(var(--mui-palette-background-defaultChannel) / 0.8)'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '10px',
                bgcolor: 'primary.lighter',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <i className='ri-bar-chart-line' style={{ fontSize: 18, color: 'var(--mui-palette-primary-main)' }} />
            </Box>
            <Box>
              <Typography variant='h6' fontWeight={700}>
                {t?.form?.title ?? 'New NIOSH Lifting Analysis'}
              </Typography>
              <Typography variant='caption' color='text.secondary'>
                {t?.form?.subtitle ?? 'Calculate the Lifting Index and Recommended Weight Limit'}
              </Typography>
            </Box>
          </Box>
          <IconButton
            onClick={onClose}
            disabled={isLoading}
            size='small'
            sx={{ color: 'text.secondary', borderRadius: '8px' }}
          >
            <i className='ri-close-line' style={{ fontSize: 20 }} />
          </IconButton>
        </Box>

        {/* ── Stepper ── */}
        <Box
          sx={{
            px: 3,
            pt: 1.5,
            pb: 1,
            borderBottom: '1px solid',
            borderColor: 'divider',
            flexShrink: 0,
            bgcolor: theme =>
              theme.palette.mode === 'dark'
                ? 'rgba(var(--mui-palette-background-defaultChannel) / 0.4)'
                : 'rgba(var(--mui-palette-background-defaultChannel) / 0.6)'
          }}
        >
          <Stepper
            activeStep={currentStep}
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
            {STEPS.map(label => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </Box>

        {/* ── Body ── */}
        <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', p: { xs: 2, md: 3 } }}>
          {submitError && (
            <Alert
              severity='error'
              onClose={() => setSubmitError(null)}
              sx={{ mb: 2.5, borderRadius: '10px' }}
              icon={<i className='ri-error-warning-line' style={{ fontSize: 18 }} />}
            >
              {submitError}
            </Alert>
          )}

          <Grid container spacing={3}>
            {/* ── Left: step content ── */}
            <Grid size={{ xs: 12, md: 7 }}>
              {/* Step 0 */}
              {currentStep === 0 && (
                <>
                  <SectionHeader icon='ri-file-text-line' label={t?.form?.sections?.taskInfo ?? 'Task Information'} />
                  <StepTaskInfo
                    formData={formData}
                    errors={errors}
                    isLoading={isLoading}
                    departments={departments}
                    users={users}
                    handleInputChange={handleInputChange}
                    t={t}
                  />
                </>
              )}

              {/* Step 1 */}
              {currentStep === 1 && (
                <>
                  <SectionHeader icon='ri-ruler-line' label={t?.form?.sections?.measurements ?? 'Lifting Parameters'} />
                  <StepLiftingParams
                    formData={formData}
                    errors={errors}
                    isLoading={isLoading}
                    handleInputChange={handleInputChange}
                    t={t}
                  />
                </>
              )}

              {/* Step 2 — Results */}
              {currentStep === 2 && (
                <>
                  <SectionHeader icon='ri-calculator-line' label={t?.form?.sections?.results ?? 'Calculate & Review'} />

                  {/* Summary of key inputs */}
                  <Box
                    sx={{
                      p: 2,
                      mb: 2.5,
                      borderRadius: '10px',
                      border: '1px solid',
                      borderColor: 'divider',
                      bgcolor: 'action.hover'
                    }}
                  >
                    <Typography variant='caption' fontWeight={700} color='text.secondary'
                      sx={{ textTransform: 'uppercase', letterSpacing: 0.6, display: 'block', mb: 1 }}>
                      {t?.form?.sections?.inputSummary ?? 'Input Summary'}
                    </Typography>
                    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1 }}>
                      {[
                        { label: 'H', value: formData.h },
                        { label: 'V', value: formData.v },
                        { label: 'D', value: formData.d },
                        { label: 'A', value: formData.a },
                        { label: 'F', value: formData.f },
                        { label: t?.form?.fields?.loadWeight ?? 'Load', value: formData.loadWeight },
                        { label: t?.form?.fields?.duration ?? 'Duration', value: formData.duration },
                        { label: t?.form?.fields?.coupling ?? 'Coupling', value: formData.coupling }
                      ].map(({ label, value }) => (
                        <Box key={label} sx={{ textAlign: 'center', p: 0.75, borderRadius: '6px', bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
                          <Typography variant='caption' color='text.secondary' display='block'>{label}</Typography>
                          <Typography variant='body2' fontWeight={700}>{value !== '' && value !== undefined ? value : '—'}</Typography>
                        </Box>
                      ))}
                    </Box>
                  </Box>

                  {/* Calculate button */}
                  {!hasCalculated && (
                    <Box sx={{ mb: 2 }}>
                      <Button
                        variant='contained'
                        fullWidth
                        size='large'
                        onClick={handleCalculate}
                        disabled={calculating}
                        startIcon={
                          calculating
                            ? <CircularProgress size={18} color='inherit' />
                            : <i className='ri-calculator-line' />
                        }
                        sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700, py: 1.5 }}
                      >
                        {calculating
                          ? (t?.form?.calculating ?? 'Calculating...')
                          : (t?.form?.calculate ?? 'Calculate Lifting Index')}
                      </Button>
                    </Box>
                  )}

                  {/* Result card */}
                  {result && (
                    <Box sx={{ mb: 1 }}>
                      <NioshResultCard result={result} />
                    </Box>
                  )}

                  {/* Recalculate hint */}
                  {hasCalculated && (
                    <Box sx={{ mt: 1.5, display: 'flex', justifyContent: 'center' }}>
                      <Button
                        variant='text'
                        size='small'
                        onClick={handleCalculate}
                        disabled={calculating}
                        startIcon={<i className='ri-refresh-line' />}
                        sx={{ color: 'text.secondary', textTransform: 'none', fontSize: '0.78rem' }}
                      >
                        {t?.form?.recalculate ?? 'Recalculate'}
                      </Button>
                    </Box>
                  )}
                </>
              )}
            </Grid>

            {/* ── Right: guidance card — always visible ── */}
            <Grid size={{ xs: 12, md: 5 }}>
              <NioshGuidanceCard />
            </Grid>
          </Grid>
        </Box>

        {/* ── Footer ── */}
        <Box
          sx={{
            px: 3,
            py: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid',
            borderColor: 'divider',
            flexShrink: 0,
            flexWrap: 'wrap',
            gap: 1.5,
            bgcolor: theme =>
              theme.palette.mode === 'dark'
                ? 'rgba(var(--mui-palette-background-defaultChannel) / 0.4)'
                : 'rgba(var(--mui-palette-background-defaultChannel) / 0.6)'
          }}
        >
          {/* Left: Cancel / Back + step dots */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Button
              variant='outlined'
              color='secondary'
              onClick={currentStep === 0 ? onClose : handleBack}
              disabled={isLoading}
              startIcon={
                currentStep === 0
                  ? <i className='ri-close-line' style={{ fontSize: 16 }} />
                  : <i className='ri-arrow-left-line' style={{ fontSize: 16 }} />
              }
              sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600 }}
            >
              {currentStep === 0 ? (t?.form?.cancel ?? 'Cancel') : (t?.form?.back ?? 'Back')}
            </Button>

            {/* Step progress dots */}
            <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'center' }}>
              {STEPS.map((_, i) => (
                <Box
                  key={i}
                  sx={{
                    width: i === currentStep ? 20 : 8,
                    height: 6,
                    borderRadius: '14px',
                    transition: 'all 0.3s ease',
                    bgcolor: i === currentStep ? 'primary.main' : i < currentStep ? 'primary.light' : 'divider',
                    opacity: i < currentStep ? 0.6 : 1
                  }}
                />
              ))}
            </Box>
          </Box>

          {/* Right: Next / Save */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Typography variant='caption' color='text.disabled'>
              {currentStep + 1} / {STEPS.length}
            </Typography>

            {!isLastStep ? (
              <Button
                variant='contained'
                onClick={handleNext}
                disabled={isLoading || !isCurrentStepValid()}
                endIcon={<i className='ri-arrow-right-line' style={{ fontSize: 16 }} />}
                sx={{
                  borderRadius: '10px',
                  textTransform: 'none',
                  fontWeight: 700,
                  boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel) / 0.35)'
                }}
              >
                {t?.form?.next ?? 'Next'}
              </Button>
            ) : (
              <Button
                variant='contained'
                color='primary'
                onClick={handleSave}
                disabled={isLoading || !hasCalculated}
                startIcon={
                  saving
                    ? <CircularProgress size={14} color='inherit' />
                    : <i className='ri-save-line' />
                }
                sx={{
                  borderRadius: '10px',
                  textTransform: 'none',
                  fontWeight: 700,
                  boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel) / 0.35)'
                }}
              >
                {saving ? (t?.form?.saving ?? 'Saving...') : (t?.form?.save ?? 'Save Analysis')}
              </Button>
            )}
          </Box>
        </Box>
      </Box>
    </Modal>
  )
}

export default AddNioshModal
