'use client'

import { useState, useEffect, useMemo } from 'react'
import {
  Dialog,
  DialogContent,
  Grid,
  TextField,
  Button,
  Box,
  Stepper,
  Step,
  StepLabel,
  Typography,
  Alert,
  CircularProgress,
  Autocomplete,
  Chip,
  Divider
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'
import { useParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { FileKey } from 'lucide-react'

import { createWorkPermitAction } from '@/server/actions/workPermitActions'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import type { WorkPermitTemplate, CreatePermitPayload } from '@/services/operations-safety-services/workPermits'
import type { User } from '@/services/usersService'
import type { Site } from '@/services/sitesService'
import type { Department } from '@/server/queries/lookupQueries'
import { useWorkPermitTranslations } from '@/hooks/useWorkPermitTranslations'

type FormValues = {
  templateId: string
  siteId: string
  departmentId: string
  startTime: string
  endTime: string
  executorId: string
  safetySupervisorId: string
  requestedByDeptHeadId: string
  requestedByGroupSupervisorId: string
  workerIds: string[]
}

const steps = [
  { label: 'Template & Location', icon: 'ri-file-list-3-line' },
  { label: 'Personnel Assignment', icon: 'ri-team-line' }
]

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

interface Props {
  open: boolean
  setOpen: (v: boolean) => void
  ssrTemplates: WorkPermitTemplate[]
  ssrUsers: User[]
  ssrSites: Site[]
  ssrDepartments: Department[]
  ssrSafetyOfficerUsers: User[]
  ssrSafetyManagerUsers: User[]
  onSuccess: () => void
}

const CreateWorkPermitForm = ({
  open,
  setOpen,
  ssrTemplates,
  ssrUsers,
  ssrSites,
  ssrDepartments,
  ssrSafetyOfficerUsers,
  ssrSafetyManagerUsers,
  onSuccess
}: Props) => {
  const { lang } = useParams() as { lang: 'ar' | 'en' }
  const isAr = lang === 'ar'
  const t = useWorkPermitTranslations()
  const { data: session } = useSession()
  const val = t?.validation

  const [activeStep, setActiveStep] = useState(0)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [permitNumber, setPermitNumber] = useState<string | null>(null)
  const [generatingNumber, setGeneratingNumber] = useState(false)

  const currentUserId = session?.user?.id || ''
  const currentUser = useMemo(
    () => ssrUsers.find(u => u.id === currentUserId) || null,
    [ssrUsers, currentUserId]
  )

  const schema = v.object({
    templateId: v.pipe(v.string(), v.minLength(1, val?.templateRequired ?? 'Template is required')),
    siteId: v.pipe(v.string(), v.minLength(1, val?.siteRequired ?? 'Site is required')),
    departmentId: v.pipe(v.string(), v.minLength(1, val?.departmentRequired ?? 'Department is required')),
    startTime: v.pipe(v.string(), v.minLength(1, val?.startDateRequired ?? 'Start time is required')),
    endTime: v.pipe(v.string(), v.minLength(1, val?.endDateRequired ?? 'End time is required')),
    executorId: v.pipe(v.string(), v.minLength(1, val?.executorRequired ?? 'Executor is required')),
    safetySupervisorId: v.pipe(v.string()),
    requestedByDeptHeadId: v.pipe(v.string()),
    requestedByGroupSupervisorId: v.pipe(v.string()),
    workerIds: v.pipe(v.array(v.string()))
  })

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    getValues,
    trigger,
    formState: { errors, isSubmitting }
  } = useForm<FormValues>({
    resolver: valibotResolver(schema),
    defaultValues: {
      templateId: '',
      siteId: '',
      departmentId: '',
      startTime: '',
      endTime: '',
      executorId: '',
      safetySupervisorId: '',
      requestedByDeptHeadId: '',
      requestedByGroupSupervisorId: '',
      workerIds: []
    }
  })

  useEffect(() => {
    if (open) {
      reset({
        templateId: '',
        siteId: '',
        departmentId: '',
        startTime: '',
        endTime: '',
        executorId: '',
        safetySupervisorId: '',
        requestedByDeptHeadId: '',
        requestedByGroupSupervisorId: '',
        workerIds: []
      })
      setActiveStep(0)
      setSubmitError(null)
      setPermitNumber(null)
      setGeneratingNumber(true)
      setTimeout(() => {
        setPermitNumber('WP-2026-' + String(Math.floor(Math.random() * 90000) + 10000))
        setGeneratingNumber(false)
      }, 300)
    }
  }, [open, reset])

  const handleClose = () => {
    if (!isSubmitting) setOpen(false)
  }

  const validateStep1 = async () => {
    const fields: (keyof FormValues)[] = ['templateId', 'siteId', 'departmentId', 'startTime', 'endTime']
    const result = await trigger(fields)
    return result
  }

  const validateStep2 = async () => {
    const fields: (keyof FormValues)[] = ['executorId']
    const result = await trigger(fields)
    return result
  }

  const handleNext = async () => {
    if (activeStep === 0) {
      const valid = await validateStep1()
      if (!valid) return
    }
    if (activeStep === 1) {
      const valid = await validateStep2()
      if (!valid) return
    }
    setActiveStep(prev => prev + 1)
  }

  const handleBack = () => {
    setActiveStep(prev => prev - 1)
  }

  const onSubmit = async (data: FormValues) => {
    setSubmitError(null)
    try {
      const site = ssrSites.find(s => s.id === data.siteId)
      const dept = ssrDepartments.find(d => d.id === data.departmentId)
      const locationParts = [site?.name, dept?.name].filter(Boolean)
      const locationArParts = [site?.nameAr || site?.name, dept?.nameAr || dept?.name].filter(Boolean)
      const payload: CreatePermitPayload = {
        templateId: data.templateId,
        startTime: new Date(data.startTime).toISOString(),
        endTime: new Date(data.endTime).toISOString(),
        location: locationParts.join(' / ') || null,
        locationAr: locationArParts.join(' / ') || null,
        departmentId: data.departmentId || null,
        siteId: data.siteId || null,
        executorId: data.executorId || null,
        safetySupervisorId: data.safetySupervisorId || null,
        requestedByDeptHeadId: data.requestedByDeptHeadId || null,
        requestedByGroupSupervisorId: data.requestedByGroupSupervisorId || null,
        workerIds: data.workerIds.length > 0 ? data.workerIds : null,
        formDataOverrides: null
      }
      const result = await createWorkPermitAction(payload)
      if (!result.success) {
        setSubmitError(result.error || (t?.form?.errors?.createFailed ?? 'Failed to create permit'))
        return
      }
      onSuccess()
      handleClose()
    } catch {
      setSubmitError(t?.form?.errors?.unexpectedError ?? 'An unexpected error occurred')
    }
  }

  const uniqueUsers = useMemo(() => {
    const seen = new Set<string>()
    return ssrUsers.filter(u => {
      if (seen.has(u.id)) return false
      seen.add(u.id)
      return true
    })
  }, [ssrUsers])

  return (
    <Dialog fullWidth open={open} onClose={handleClose} maxWidth='md' scroll='body'
      PaperProps={{ sx: { borderRadius: '16px', overflow: 'hidden', bgcolor: 'background.paper' } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, p: 4, pb: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ width: 50, height: 50, borderRadius: '14px', background: 'linear-gradient(135deg, var(--mui-palette-warning-light), var(--mui-palette-warning-dark))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 12px rgba(var(--mui-palette-warning-mainChannel) / 0.35)' }}>
          <FileKey size={24} color='white' />
        </Box>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant='h5' fontWeight={700} sx={{ lineHeight: 1.2 }}>
            {t?.form?.createTitle ?? 'Create Work Permit'}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }}>
            {t?.form?.createSubtitle ?? 'Follow the steps to create a new work permit'}
          </Typography>
        </Box>
      </Box>

      <Box sx={{ px: 4, pt: 3 }}>
        <Stepper activeStep={activeStep} alternativeLabel>
          {steps.map(s => (
            <Step key={s.label}>
              <StepLabel
                StepIconComponent={() => (
                  <Box sx={{ width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: activeStep >= steps.indexOf(s) ? 'warning.main' : 'action.disabledBackground', color: activeStep >= steps.indexOf(s) ? 'white' : 'text.disabled', transition: 'all 0.2s' }}>
                    <i className={s.icon} style={{ fontSize: 14 }} />
                  </Box>
                )}
              >
                {s.label}
              </StepLabel>
            </Step>
          ))}
        </Stepper>
      </Box>

      <DialogContent sx={{ p: 0 }}>
        <Box sx={{ p: 4 }}>
          {submitError && (
            <Alert severity='error' sx={{ mb: 3, borderRadius: '10px' }} onClose={() => setSubmitError(null)}>
              {submitError}
            </Alert>
          )}

          {permitNumber && !generatingNumber && (
            <Box sx={{ mb: 4, p: 2, borderRadius: '10px', bgcolor: 'warning.lighter', border: '1px solid', borderColor: 'warning.light', display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <i className='ri-file-list-line' style={{ fontSize: 18, color: 'var(--mui-palette-warning-dark)' }} />
              <Box>
                <Typography variant='caption' color='text.secondary' fontWeight={600}>Permit Number</Typography>
                <Typography variant='body1' fontWeight={700} color='warning.dark' sx={{ fontFamily: 'monospace' }}>{permitNumber}</Typography>
              </Box>
            </Box>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            {activeStep === 0 && (
              <>
                <Box sx={{ mb: 4 }}>
                  <SectionHeader icon='ri-file-list-3-line' title={t?.form?.sections?.templateTitle ?? 'Template Selection'} subtitle={t?.form?.sections?.templateSubtitle ?? 'Select a template and specify the work location'} />
                  <Grid container spacing={3}>
                    <Grid size={{ xs: 12 }}>
                      <Controller name='templateId' control={control} render={({ field: { value, onChange } }) => (
                        <Autocomplete
                          options={ssrTemplates}
                          getOptionLabel={opt => (isAr ? opt.nameAr : opt.name)}
                          value={ssrTemplates.find(tmpl => tmpl.id === value) || null}
                          onChange={(_, newVal) => onChange(newVal ? newVal.id : '')}
                          renderInput={params => (
                            <TextField {...params} fullWidth label={t?.form?.fields?.template ?? 'Template'} error={!!errors.templateId} helperText={errors.templateId?.message} sx={fieldSx} />
                          )}
                        />
                      )} />
                    </Grid>
                  </Grid>
                </Box>

                <Divider sx={{ mb: 4 }} />

                <Box sx={{ mb: 4 }}>
                  <SectionHeader icon='ri-map-pin-line' title={t?.form?.sections?.locationTitle ?? 'Location'} subtitle={t?.form?.sections?.locationSubtitle ?? 'Select site and department'} />
                  <Grid container spacing={3}>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <Controller name='siteId' control={control} render={({ field: { value, onChange } }) => (
                        <Autocomplete
                          options={ssrSites}
                          getOptionLabel={opt => (isAr ? opt.nameAr || opt.name : opt.name)}
                          getOptionKey={opt => opt.id}
                          value={ssrSites.find(s => s.id === value) || null}
                          onChange={(_, newVal) => onChange(newVal ? newVal.id : '')}
                          renderInput={params => (
                            <TextField {...params} fullWidth label={t?.form?.fields?.site ?? 'Site'} error={!!errors.siteId} helperText={errors.siteId?.message} sx={fieldSx} />
                          )}
                        />
                      )} />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <Controller name='departmentId' control={control} render={({ field: { value, onChange } }) => (
                        <Autocomplete
                          options={ssrDepartments}
                          getOptionLabel={opt => (isAr ? opt.nameAr || opt.name : opt.name)}
                          getOptionKey={opt => opt.id}
                          value={ssrDepartments.find(d => d.id === value) || null}
                          onChange={(_, newVal) => onChange(newVal ? newVal.id : '')}
                          renderInput={params => (
                            <TextField {...params} fullWidth label={t?.form?.fields?.department ?? 'Department'} error={!!errors.departmentId} helperText={errors.departmentId?.message} sx={fieldSx} />
                          )}
                        />
                      )} />
                    </Grid>
                  </Grid>
                </Box>

                <Divider sx={{ mb: 4 }} />

                <Box sx={{ mb: 4 }}>
                  <SectionHeader icon='ri-calendar-line' title={t?.form?.sections?.durationTitle ?? 'Duration'} subtitle={t?.form?.sections?.durationSubtitle ?? 'Set permit validity period'} />
                  <Grid container spacing={3}>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <Controller name='startTime' control={control} render={({ field }) => (
                        <TextField {...field} fullWidth type='datetime-local' label={t?.form?.fields?.startDate ?? 'Start Date'} error={!!errors.startTime} helperText={errors.startTime?.message} slotProps={{ inputLabel: { shrink: true } }} sx={fieldSx} />
                      )} />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <Controller name='endTime' control={control} render={({ field }) => (
                        <TextField {...field} fullWidth type='datetime-local' label={t?.form?.fields?.endDate ?? 'End Date'} error={!!errors.endTime} helperText={errors.endTime?.message} slotProps={{ inputLabel: { shrink: true } }} sx={fieldSx} />
                      )} />
                    </Grid>
                  </Grid>
                </Box>
              </>
            )}

            {activeStep === 1 && (
              <>
                <Box sx={{ mb: 4 }}>
                  <SectionHeader icon='ri-team-line' title={t?.form?.sections?.assignmentTitle ?? 'Personnel Assignment'} subtitle={t?.form?.sections?.assignmentSubtitle ?? 'Assign responsible personnel'} />
                  <Grid container spacing={3}>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <Controller name='executorId' control={control} render={({ field: { value, onChange } }) => (
                        <Autocomplete
                          options={uniqueUsers}
                          getOptionKey={opt => opt.id}
                          getOptionLabel={opt => (isAr ? opt.fullNameAr || opt.fullName : opt.fullName)}
                          value={uniqueUsers.find(u => u.id === value) || null}
                          onChange={(_, newVal) => onChange(newVal ? newVal.id : '')}
                          renderInput={params => (
                            <TextField {...params} fullWidth label={t?.form?.fields?.executor ?? 'Executor'} error={!!errors.executorId} helperText={errors.executorId?.message} sx={fieldSx} />
                          )}
                        />
                      )} />
                      {currentUser && (
                        <Typography variant='caption' color='text.secondary' sx={{ mt: 0.5, display: 'block' }}>
                          {isAr ? 'المنفذ الافتراضي: ' : 'Default: '}
                          {isAr ? currentUser.fullNameAr || currentUser.fullName : currentUser.fullName}
                        </Typography>
                      )}
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <Controller name='safetySupervisorId' control={control} render={({ field: { value, onChange } }) => (
                        <Autocomplete
                          options={ssrSafetyOfficerUsers}
                          getOptionKey={opt => opt.id}
                          getOptionLabel={opt => (isAr ? opt.fullNameAr || opt.fullName : opt.fullName)}
                          value={ssrSafetyOfficerUsers.find(u => u.id === value) || null}
                          onChange={(_, newVal) => onChange(newVal ? newVal.id : '')}
                          renderInput={params => (
                            <TextField {...params} fullWidth label={t?.form?.fields?.safetySupervisor ?? 'Safety Supervisor'} error={!!errors.safetySupervisorId} helperText={errors.safetySupervisorId?.message} sx={fieldSx} />
                          )}
                        />
                      )} />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <Controller name='requestedByDeptHeadId' control={control} render={({ field: { value, onChange } }) => (
                        <Autocomplete
                          options={uniqueUsers}
                          getOptionKey={opt => opt.id}
                          getOptionLabel={opt => (isAr ? opt.fullNameAr || opt.fullName : opt.fullName)}
                          value={uniqueUsers.find(u => u.id === value) || null}
                          onChange={(_, newVal) => onChange(newVal ? newVal.id : '')}
                          renderInput={params => (
                            <TextField {...params} fullWidth label={t?.form?.fields?.deptHead ?? 'Department Head'} error={!!errors.requestedByDeptHeadId} helperText={errors.requestedByDeptHeadId?.message} sx={fieldSx} />
                          )}
                        />
                      )} />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <Controller name='requestedByGroupSupervisorId' control={control} render={({ field: { value, onChange } }) => (
                        <Autocomplete
                          options={ssrSafetyManagerUsers}
                          getOptionKey={opt => opt.id}
                          getOptionLabel={opt => (isAr ? opt.fullNameAr || opt.fullName : opt.fullName)}
                          value={ssrSafetyManagerUsers.find(u => u.id === value) || null}
                          onChange={(_, newVal) => onChange(newVal ? newVal.id : '')}
                          renderInput={params => (
                            <TextField {...params} fullWidth label={t?.form?.fields?.groupSupervisor ?? 'Group Supervisor'} error={!!errors.requestedByGroupSupervisorId} helperText={errors.requestedByGroupSupervisorId?.message} sx={fieldSx} />
                          )}
                        />
                      )} />
                    </Grid>
                  </Grid>
                </Box>

                <Divider sx={{ mb: 4 }} />

                <Box sx={{ mb: 4 }}>
                  <SectionHeader icon='ri-user-line' title={t?.form?.sections?.workersTitle ?? 'Workers'} subtitle={t?.form?.sections?.workersSubtitle ?? 'Select workers to assign to this permit'} />
                  <Grid container spacing={3}>
                    <Grid size={{ xs: 12 }}>
                      <Controller name='workerIds' control={control} render={({ field: { value, onChange } }) => (
                        <Autocomplete
                          multiple
                          options={uniqueUsers}
                          getOptionKey={opt => opt.id}
                          getOptionLabel={opt => (isAr ? opt.fullNameAr || opt.fullName : opt.fullName)}
                          value={uniqueUsers.filter(u => value.includes(u.id))}
                          onChange={(_, newVal) => onChange(newVal.map(u => u.id))}
                          renderInput={params => (
                            <TextField {...params} fullWidth label={t?.form?.fields?.workers ?? 'Workers'} placeholder='Select workers...' sx={fieldSx} />
                          )}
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
                </Box>
              </>
            )}

            <Divider sx={{ mb: 3 }} />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
              <Button type='button' variant='outlined' color='secondary' onClick={handleClose} disabled={isSubmitting}
                sx={{ borderRadius: '10px', px: 3, py: 1.5, fontWeight: 600 }}>
                {t?.form?.actions?.cancel ?? 'Cancel'}
              </Button>
              <Box sx={{ display: 'flex', gap: 2 }}>
                {activeStep > 0 && (
                  <Button type='button' variant='outlined' onClick={handleBack} disabled={isSubmitting}
                    sx={{ borderRadius: '10px', px: 3, py: 1.5, fontWeight: 600 }}>
                    {t?.form?.actions?.back ?? 'Back'}
                  </Button>
                )}
                {activeStep < steps.length - 1 ? (
                  <Button type='button' variant='contained' color='warning' onClick={handleNext}
                    sx={{ borderRadius: '10px', px: 4, py: 1.5, fontWeight: 600 }}>
                    {t?.form?.actions?.next ?? 'Next'}
                  </Button>
                ) : (
                  <PermissionGate permission={PERMISSIONS.PERMITS.CREATE}>
                    <Button type='submit' variant='contained' color='warning' disabled={isSubmitting}
                      startIcon={isSubmitting ? <CircularProgress size={16} color='inherit' /> : <i className='ri-add-line' />}
                      sx={{ borderRadius: '10px', px: 4, py: 1.5, fontWeight: 600 }}>
                      {isSubmitting ? (t?.form?.actions?.creating ?? 'Creating...') : (t?.form?.actions?.create ?? 'Create Permit')}
                    </Button>
                  </PermissionGate>
                )}
              </Box>
            </Box>
          </form>
        </Box>
      </DialogContent>
    </Dialog>
  )
}

export default CreateWorkPermitForm
