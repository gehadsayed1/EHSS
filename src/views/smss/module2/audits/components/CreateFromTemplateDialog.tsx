'use client'

import { forwardRef, useEffect, useState } from 'react'

import { useParams, useRouter } from 'next/navigation'

import {
  Dialog,
  DialogContent,
  Grid,
  TextField,
  Button,
  Box,
  Divider,
  Autocomplete,
  Typography,
  ToggleButton,
  ToggleButtonGroup
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'
import { Building2, ClipboardList, FileText, Users } from 'lucide-react'
import { toast } from 'react-hot-toast'

import {
  buildCreateAuditFromTemplatePayload,
  createAuditFromTemplate
} from '@/services/operations-safety-services/audits'
import type { AuditTemplateListItemDTO } from '@/services/operations-safety-services/audits/types'
import type { Department } from '@/server/queries/lookupQueries'
import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import { useDictionary } from '@/contexts/DictionaryContext'
import { getDepartmentsCached } from '@/services/sharedCacheUtils'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import UserAutocomplete from '@/components/ssmsComponents/UserAutocomplete'
import AuditFormSection from './AuditForm/AuditFormSection'

const CustomDateInput = forwardRef((props: any, ref) => (
  <TextField fullWidth inputRef={ref} {...props} label={props.label || ''} autoComplete='off' />
))

CustomDateInput.displayName = 'CustomDateInput'

export const CreateAuditFromTemplateSchema = v.object({
  templateId: v.pipe(v.string(), v.minLength(1, 'Template is required')),
  auditDate: v.date(),
  departmentId: v.optional(v.string()),
  auditorIds: v.optional(v.array(v.string())),
  externalAuditorIds: v.optional(v.array(v.string()))
})

export type CreateAuditFromTemplateSchemaType = v.InferOutput<typeof CreateAuditFromTemplateSchema>

type AssignmentMode = 'department' | 'users'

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

const toggleGroupSx = {
  mb: 3,
  bgcolor: 'action.hover',
  borderRadius: '14px',
  p: 0.5,
  gap: 0.5,
  width: '100%',
  display: 'flex',
  '& .MuiToggleButton-root': {
    flex: 1,
    border: 'none',
    borderRadius: '10px !important',
    py: 1.25,
    textTransform: 'none',
    fontWeight: 600,
    fontSize: '0.9rem',
    color: 'text.secondary',
    '&.Mui-selected': {
      bgcolor: 'background.paper',
      color: 'info.main',
      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
      '&:hover': { bgcolor: 'background.paper' }
    }
  }
}

interface CreateFromTemplateDialogProps {
  open: boolean
  setOpen: (open: boolean) => void
  templates: AuditTemplateListItemDTO[]
  onSuccess?: () => void
}

const CreateFromTemplateDialog = ({ open, setOpen, templates, onSuccess }: CreateFromTemplateDialogProps) => {
  const { lang } = useParams()
  const langValue = (Array.isArray(lang) ? lang[0] : lang) || 'en'
  const isAr = langValue === 'ar'
  const router = useRouter()
  const t = useAuditTranslations()
  const dictionary = useDictionary()
  const shared = (dictionary['shared'] as unknown as Record<string, string>) || {}

  const cft = (t as { createFromTemplate?: Record<string, unknown> })?.createFromTemplate || {}
  const cftSections = (cft.sections as Record<string, string>) || {}

  const [departments, setDepartments] = useState<Department[]>([])
  const [assignmentMode, setAssignmentMode] = useState<AssignmentMode>('department')

  const activeTemplates = templates.filter(template => template.isActive)

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting }
  } = useForm<CreateAuditFromTemplateSchemaType>({
    resolver: valibotResolver(CreateAuditFromTemplateSchema),
    defaultValues: {
      templateId: '',
      auditDate: new Date(),
      departmentId: '',
      auditorIds: [],
      externalAuditorIds: []
    }
  })

  const handleAssignmentModeChange = (_: React.MouseEvent<HTMLElement>, value: AssignmentMode | null) => {
    if (!value) return

    setAssignmentMode(value)

    if (value === 'department') {
      setValue('auditorIds', [])
      setValue('externalAuditorIds', [])
      clearErrors(['auditorIds', 'externalAuditorIds'])
    } else {
      setValue('departmentId', '')
      clearErrors('departmentId')
    }
  }

  useEffect(() => {
    if (!open) return

    const loadLookups = async () => {
      try {
        const deptRes = await getDepartmentsCached()
        setDepartments(deptRes || [])
      } catch (error) {
        console.error('Failed to load audit create lookups', error)
      }
    }

    loadLookups()
    setAssignmentMode('department')
    reset({
      templateId: '',
      auditDate: new Date(),
      departmentId: '',
      auditorIds: [],
      externalAuditorIds: []
    })
  }, [open, reset])

  const handleClose = () => {
    if (isSubmitting) return
    setOpen(false)
  }

  const onSubmit = async (data: CreateAuditFromTemplateSchemaType) => {
    if (assignmentMode === 'department') {
      if (!data.departmentId?.trim()) {
        setError('departmentId', {
          type: 'required',
          message: (cft.departmentRequired as string) || (isAr ? 'القسم مطلوب' : 'Department is required')
        })

        return
      }
    } else if (!data.auditorIds?.length) {
      setError('auditorIds', {
        type: 'required',
        message: (cft.auditorsRequired as string) || (isAr ? 'اختر مستخدمًا واحدًا على الأقل' : 'Select at least one user')
      })

      return
    }

    try {
      const payload = buildCreateAuditFromTemplatePayload(
        data.templateId,
        data.auditDate,
        assignmentMode,
        {
          departmentId: data.departmentId,
          auditorIds: data.auditorIds,
          externalAuditorIds: data.externalAuditorIds
        }
      )

      const newAudit = await createAuditFromTemplate(data.templateId, payload)

      toast.success(
        (t as { table?: { snackbar?: { created?: string } } })?.table?.snackbar?.created ||
          (isAr ? 'تم إنشاء المراجعة بنجاح' : 'Audit created successfully')
      )
      handleClose()
      onSuccess?.()

      if (newAudit?.id) {
        router.push(`/${langValue}/operations-safety/audits/${newAudit.id}`)
      }
    } catch (err: unknown) {
      console.error(err)
      const axiosErr = err as { response?: { data?: { title?: string; detail?: string; message?: string; errors?: Record<string, string[]> } } }
      const data = axiosErr.response?.data
      const serverMsg =
        data?.title ||
        data?.detail ||
        data?.message ||
        (data?.errors ? Object.values(data.errors).flat().join(' | ') : '')

      toast.error(
        serverMsg ||
          (isAr ? 'فشل إنشاء المراجعة' : 'Failed to create audit')
      )
    }
  }

  return (
    <Dialog
      fullWidth
      open={open}
      onClose={handleClose}
      maxWidth='lg'
      scroll='body'
      PaperProps={{
        sx: {
          borderRadius: '14px',
          boxShadow: theme =>
            theme.palette.mode === 'dark'
              ? '0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.06)'
              : '0 24px 64px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.04)',
          overflow: 'hidden',
          bgcolor: 'background.paper'
        }
      }}
    >
      <Box>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 2,
            p: 4,
            borderBottom: '1px solid',
            borderColor: 'divider',
            bgcolor: theme =>
              theme.palette.mode === 'dark'
                ? 'rgba(var(--mui-palette-background-defaultChannel) / 0.4)'
                : 'rgba(var(--mui-palette-background-defaultChannel) / 0.6)'
          }}
        >
          <Box
            sx={{
              width: 52,
              height: 52,
              borderRadius: '14px',
              background: 'linear-gradient(135deg, var(--mui-palette-primary-light), var(--mui-palette-primary-dark))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel) / 0.35)'
            }}
          >
            <ClipboardList className='w-7 h-7 text-white' />
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant='h4' fontWeight={700} sx={{ lineHeight: 1.2 }}>
              {(cft.title as string) || (isAr ? 'إنشاء مراجعة' : 'Create Audit')}
            </Typography>
          </Box>
        </Box>

        <DialogContent sx={{ p: 0 }}>
          <Box sx={{ p: 4 }}>
            {activeTemplates.length === 0 ? (
              <Box sx={{ py: 6, textAlign: 'center' }}>
                <Typography color='text.secondary' sx={{ mb: 2 }}>
                  {isAr ? 'لا توجد قوالب نشطة. أنشئ قالبًا أولاً.' : 'No active templates. Please create a template first.'}
                </Typography>
                <Button
                  variant='outlined'
                  onClick={() => {
                    handleClose()
                    router.push(`/${langValue}/operations-safety/audits/templates`)
                  }}
                >
                  {isAr ? 'إدارة القوالب' : 'Manage Templates'}
                </Button>
              </Box>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)}>
                <AuditFormSection
                  icon={FileText}
                  color='primary'
                  title={cftSections.template || (isAr ? 'اختيار القالب' : 'Template Selection')}
                  subtitle={
                    cftSections.templateSubtitle ||
                    (isAr ? 'اختر قالب المراجعة الذي سيتم نسخ بنوده' : 'Choose the audit template to clone structure from')
                  }
                >
                  <Grid container spacing={3}>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <Controller
                        name='templateId'
                        control={control}
                        render={({ field: { value, onChange } }) => (
                          <Autocomplete
                            options={activeTemplates}
                            getOptionLabel={option => (isAr ? option.nameAr || option.name : option.name)}
                            value={activeTemplates.find(template => template.id === value) || null}
                            onChange={(_, newValue) => onChange(newValue ? newValue.id : '')}
                            renderOption={(props, option) => (
                              <li {...props} key={option.id}>
                                {isAr ? option.nameAr || option.name : option.name}
                              </li>
                            )}
                            renderInput={params => (
                              <TextField
                                {...params}
                                fullWidth
                                label={
                                  (t as { form?: { fields?: { template?: string } } })?.form?.fields?.template ||
                                  (isAr ? 'قالب المراجعة' : 'Audit Template')
                                }
                                error={!!errors.templateId}
                                helperText={errors.templateId?.message}
                                sx={fieldSx}
                              />
                            )}
                          />
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <Controller
                        name='auditDate'
                        control={control}
                        render={({ field }) => (
                          <AppReactDatepicker
                            showTimeSelect
                            timeFormat='HH:mm'
                            timeIntervals={15}
                            selected={field.value ? new Date(field.value) : null}
                            dateFormat='MM/dd/yyyy h:mm aa'
                            onChange={date => field.onChange(date)}
                            customInput={
                              <CustomDateInput
                                label={
                                  (t as { form?: { fields?: { date?: string } } })?.form?.fields?.date ||
                                  (isAr ? 'تاريخ المراجعة' : 'Audit Date')
                                }
                                error={!!errors.auditDate}
                                helperText={errors.auditDate?.message as string}
                                sx={fieldSx}
                              />
                            }
                          />
                        )}
                      />
                    </Grid>
                  </Grid>
                </AuditFormSection>

                <AuditFormSection
                  icon={Building2}
                  color='info'
                  title={cftSections.assignment || (isAr ? 'التعيين' : 'Assignment')}
                  subtitle={
                    cftSections.assignmentSubtitle ||
                    (isAr ? 'عيّن المراجعة لقسم أو لمستخدمين' : 'Assign to a department or to specific users')
                  }
                >
                  <ToggleButtonGroup
                    value={assignmentMode}
                    exclusive
                    onChange={handleAssignmentModeChange}
                    size='small'
                    sx={toggleGroupSx}
                  >
                    <ToggleButton value='department'>
                      <Building2 size={18} style={{ marginInlineEnd: 8 }} />
                      {(cft.assignDepartment as string) || (isAr ? 'قسم' : 'Department')}
                    </ToggleButton>
                    <ToggleButton value='users'>
                      <Users size={18} style={{ marginInlineEnd: 8 }} />
                      {(cft.assignUsers as string) || (isAr ? 'مستخدمون' : 'Users')}
                    </ToggleButton>
                  </ToggleButtonGroup>

                  <Grid container spacing={3}>
                    {assignmentMode === 'department' ? (
                      <Grid size={{ xs: 12 }}>
                        <Controller
                          name='departmentId'
                          control={control}
                          render={({ field: { value, onChange } }) => (
                            <Autocomplete
                              options={departments}
                              getOptionLabel={option => (isAr ? option.nameAr || option.name : option.name || '')}
                              value={departments.find(department => department.id === value) || null}
                              onChange={(_, newValue) => onChange(newValue ? newValue.id : '')}
                              renderOption={(props, option) => (
                                <li {...props} key={option.id}>
                                  {isAr ? option.nameAr || option.name : option.name || ''}
                                </li>
                              )}
                              renderInput={params => (
                                <TextField
                                  {...params}
                                  fullWidth
                                  label={shared.Department || (isAr ? 'القسم' : 'Department')}
                                  error={!!errors.departmentId}
                                  helperText={errors.departmentId?.message}
                                  sx={fieldSx}
                                />
                              )}
                            />
                          )}
                        />
                      </Grid>
                    ) : (
                      <>
                        <Grid size={{ xs: 12 }}>
                          <Controller
                            name='auditorIds'
                            control={control}
                            render={({ field }) => (
                              <UserAutocomplete
                                multiple
                                label={
                                  (cft.internalAuditors as string) ||
                                  (isAr ? 'المراجعون الداخليون' : 'Internal auditors')
                                }
                                value={field.value || []}
                                onChange={selected => {
                                  if (Array.isArray(selected)) {
                                    field.onChange(
                                      selected.map(item => (typeof item === 'string' ? item : item.id))
                                    )
                                  } else {
                                    field.onChange([])
                                  }
                                }}
                                error={!!errors.auditorIds}
                                helperText={errors.auditorIds?.message}
                              />
                            )}
                          />
                        </Grid>
                        <Grid size={{ xs: 12 }}>
                          <Controller
                            name='externalAuditorIds'
                            control={control}
                            render={({ field }) => (
                              <UserAutocomplete
                                multiple
                                label={
                                  (cft.externalAuditors as string) ||
                                  (isAr ? 'المراجعون الخارجيون (اختياري)' : 'External auditors (optional)')
                                }
                                value={field.value || []}
                                onChange={selected => {
                                  if (Array.isArray(selected)) {
                                    field.onChange(
                                      selected.map(item => (typeof item === 'string' ? item : item.id))
                                    )
                                  } else {
                                    field.onChange([])
                                  }
                                }}
                              />
                            )}
                          />
                        </Grid>
                      </>
                    )}
                  </Grid>
                </AuditFormSection>

                <Box sx={{ mt: 2 }}>
                  <Divider sx={{ mb: 3 }} />
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                    <Button
                      type='button'
                      variant='outlined'
                      color='secondary'
                      onClick={handleClose}
                      disabled={isSubmitting}
                      sx={{ borderRadius: '10px', px: 4, py: 1.5, fontWeight: 600 }}
                    >
                      {shared.Cancel || (t as { common?: { cancel?: string } })?.common?.cancel || (isAr ? 'إلغاء' : 'Cancel')}
                    </Button>
                    <Button
                      type='submit'
                      variant='contained'
                      disabled={isSubmitting}
                      sx={{
                        borderRadius: '10px',
                        px: 4,
                        py: 1.5,
                        fontWeight: 600,
                        boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel) / 0.35)'
                      }}
                    >
                      {isSubmitting
                        ? (t as { common?: { saving?: string } })?.common?.saving || (isAr ? 'جاري الإنشاء...' : 'Creating...')
                        : isAr
                          ? 'إنشاء المراجعة'
                          : 'Create Audit'}
                    </Button>
                  </Box>
                </Box>
              </form>
            )}
          </Box>
        </DialogContent>
      </Box>
    </Dialog>
  )
}

export default CreateFromTemplateDialog
