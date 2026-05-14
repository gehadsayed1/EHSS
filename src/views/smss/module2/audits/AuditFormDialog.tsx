'use client'

import { useEffect, useState } from 'react'

import { Controller, useForm, useFieldArray } from 'react-hook-form'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Box,
  Typography,
  Button,
  TextField,
  MenuItem,
  CircularProgress,
  IconButton,
  Autocomplete,
  Card,
  CardContent
} from '@mui/material'

import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import { useLocale } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import {
  createAudit,
  updateAudit,
  getAuditTypes,
  getAuditFindingsPaged,
  createAuditType
} from '@/services/operations-safety-services/audits'
import type {
  AuditListItemDTO,
  AuditTemplateListItemDTO,
  UserType,
  AuditType,
  AuditFindingLookupItem,
  AuditFindingItemModel
} from '@/services/operations-safety-services/audits/types'
import type { Department } from '@/server/queries/lookupQueries'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import BilingualField from '@/components/form/BilingualField'

interface AuditFormDialogProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  selectedAudit: AuditListItemDTO | null
  auditors: UserType[]
  departments: Department[]
  templates: AuditTemplateListItemDTO[]
  auditTypes: AuditType[]
  findings: AuditFindingLookupItem[]
}

interface FormValues {
  name: string
  nameAr: string
  description: string
  descriptionAr: string
  auditTypeId: number
  auditDate: Date
  departmentId: string
  auditorIds: UserType[]
  findings: AuditFindingItemModel[]
  status: string
}

const AUDIT_STATUSES = ['Draft', 'Scheduled', 'In Progress', 'Closed', 'Cancelled']

const AuditFormDialog = ({
  open,
  onClose,
  onSuccess,
  selectedAudit,
  auditors,
  departments,
  templates,
  auditTypes,
  findings
}: AuditFormDialogProps) => {
  const t = useAuditTranslations()
  const locale = useLocale()
  const isAr = locale === 'ar'
  const isEdit = !!selectedAudit

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [openAuditTypeDialog, setOpenAuditTypeDialog] = useState(false)

  const [auditTypeFormData, setAuditTypeFormData] = useState({
    name: '',
    nameAr: '',
    description: '',
    descriptionAr: ''
  })

  const [auditTypeSaving, setAuditTypeSaving] = useState(false)
  const [auditTypeError, setAuditTypeError] = useState<string | null>(null)

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<FormValues>({
    defaultValues: {
      name: '',
      nameAr: '',
      description: '',
      descriptionAr: '',
      auditTypeId: 0,
      auditDate: new Date(),
      departmentId: '',
      auditorIds: [],
      findings: [],
      status: 'Draft'
    }
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'findings'
  })

  useEffect(() => {
    if (open) {
      setError(null)

      if (selectedAudit) {
        const matchedAuditors = auditors.filter(a => (selectedAudit as any).auditorIds?.includes(a.id))

        reset({
          name: selectedAudit.name || '',
          nameAr: selectedAudit.nameAr || '',
          description: selectedAudit.description || '',
          descriptionAr: selectedAudit.descriptionAr || '',
          auditTypeId: selectedAudit.auditTypeId || 0,
          auditDate: selectedAudit.auditDate ? new Date(selectedAudit.auditDate) : new Date(),
          departmentId: selectedAudit.departmentId || '',
          auditorIds: matchedAuditors,
          findings: selectedAudit.findings || [],
          status: selectedAudit.statusName || 'Draft'
        })
      } else {
        reset({
          name: '',
          nameAr: '',
          description: '',
          descriptionAr: '',
          auditTypeId: 0,
          auditDate: new Date(),
          departmentId: '',
          auditorIds: [],
          findings: [],
          status: 'Draft'
        })
      }
    }
  }, [open, selectedAudit, auditors, reset])

  const handleClose = () => {
    if (!saving) onClose()
  }

  const onSubmit = async (data: FormValues) => {
    setSaving(true)
    setError(null)

    try {
      if (isEdit && selectedAudit) {
        await updateAudit(selectedAudit.id, {
          id: selectedAudit.id,
          name: data.name,
          nameAr: data.nameAr,
          description: data.description,
          descriptionAr: data.descriptionAr,
          auditTypeId: data.auditTypeId,
          auditDate: data.auditDate.toISOString(),
          departmentId: data.departmentId,
          auditorIds: data.auditorIds.map(a => a.id),
          externalAuditorIds: [],
          findings: data.findings,
          status: data.status
        })
      } else {
        await createAudit({
          name: data.name,
          nameAr: data.nameAr,
          description: data.description,
          descriptionAr: data.descriptionAr,
          auditTypeId: data.auditTypeId,
          auditDate: data.auditDate.toISOString(),
          departmentId: data.departmentId || undefined,
          auditorIds: data.auditorIds.map(a => a.id),
          findings: data.findings
        })
      }

      onSuccess()
      onClose()
    } catch (err: any) {
      const msg = err?.response?.data?.errors
        ? Object.values(err.response.data.errors).flat().join(' | ')
        : err?.response?.data?.message || err?.response?.data?.title || err?.message

      setError(msg || (isAr ? 'حدث خطأ' : 'An error occurred'))
    } finally {
      setSaving(false)
    }
  }

  const handleCreateAuditType = async () => {
    if (!auditTypeFormData.name.trim() || !auditTypeFormData.nameAr.trim()) {
      setAuditTypeError(isAr ? 'الاسم بالعربية والإنجليزية مطلوب' : 'Both English and Arabic names are required')

      return
    }

    setAuditTypeSaving(true)
    setAuditTypeError(null)

    try {
      const newAuditType = await createAuditType({
        name: auditTypeFormData.name,
        nameAr: auditTypeFormData.nameAr,
        description: auditTypeFormData.description || undefined,
        descriptionAr: auditTypeFormData.descriptionAr || undefined,
        displayOrder: 0
      })

      // Close dialog and reset form
      setOpenAuditTypeDialog(false)
      setAuditTypeFormData({ name: '', nameAr: '', description: '', descriptionAr: '' })

      // Trigger parent to refresh audit types
      onSuccess()
    } catch (err: any) {
      const msg = err?.response?.data?.errors
        ? Object.values(err.response.data.errors).flat().join(' | ')
        : err?.response?.data?.message || err?.response?.data?.title || err?.message

      setAuditTypeError(msg || (isAr ? 'حدث خطأ' : 'An error occurred'))
    } finally {
      setAuditTypeSaving(false)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth='sm'
      fullWidth
      slotProps={{ paper: { sx: { borderRadius: '14px' } } }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 2,
          borderBottom: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Typography variant='h6' component='span' fontWeight={700}>
          {isEdit
            ? t?.common?.editAudit || (isAr ? 'تعديل التدقيق' : 'Edit Audit')
            : t?.common?.addAudit || (isAr ? 'إضافة تدقيق' : 'Add Audit')}
        </Typography>
        <IconButton onClick={handleClose} size='small' disabled={saving}>
          <i className='ri-close-line' />
        </IconButton>
      </DialogTitle>

      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 3 }}>
          {error && (
            <Typography color='error' variant='body2'>
              {error}
            </Typography>
          )}

          <BilingualField
            label={isAr ? 'الاسم' : 'Name'}
            enName='name'
            arName='nameAr'
            control={control}
            enError={errors.name?.message}
            arError={errors.nameAr?.message}
            enRules={{ required: isAr ? 'الاسم مطلوب' : 'Name is required' }}
            arRules={{ required: isAr ? 'الاسم بالعربية مطلوب' : 'Arabic name is required' }}
          />

          <BilingualField
            label={isAr ? 'الوصف' : 'Description'}
            enName='description'
            arName='descriptionAr'
            control={control}
            enError={errors.description?.message}
            arError={errors.descriptionAr?.message}
            multiline
            rows={3}
          />

          <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
            <Box sx={{ flex: 1 }}>
              <Controller
                name='auditTypeId'
                control={control}
                rules={{ required: isAr ? 'نوع التدقيق مطلوب' : 'Audit type is required' }}
                render={({ field }) => (
                  <Autocomplete
                    options={auditTypes}
                    value={auditTypes.find(t => t.id === field.value) || null}
                    getOptionLabel={o => (isAr ? o.nameAr || o.name : o.name)}
                    isOptionEqualToValue={(a, b) => a.id === b.id}
                    onChange={(_, newValue) => field.onChange(newValue?.id || 0)}
                    renderInput={params => (
                      <TextField
                        {...params}
                        label={t?.form?.auditType || (isAr ? 'نوع التدقيق' : 'Audit Type')}
                        error={!!errors.auditTypeId}
                        helperText={errors.auditTypeId?.message}
                      />
                    )}
                  />
                )}
              />
            </Box>
            <Button
              variant='outlined'
              onClick={() => setOpenAuditTypeDialog(true)}
              startIcon={<i className='ri-add-line' />}
            >
              {isAr ? 'إضافة' : 'Add'}
            </Button>
          </Box>

          <Controller
            name='auditDate'
            control={control}
            rules={{ required: isAr ? 'التاريخ مطلوب' : 'Date is required' }}
            render={({ field }) => (
              <AppReactDatepicker
                selected={field.value}
                onChange={(date: Date | null) => field.onChange(date ?? new Date())}
                dateFormat='dd/MM/yyyy'
                customInput={
                  <TextField
                    fullWidth
                    label={t?.form?.auditDate || (isAr ? 'تاريخ التدقيق' : 'Audit Date')}
                    error={!!errors.auditDate}
                    helperText={errors.auditDate?.message as string}
                  />
                }
              />
            )}
          />

          <Controller
            name='departmentId'
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                select
                fullWidth
                label={t?.form?.department || (isAr ? 'القسم' : 'Department')}
                error={!!errors.departmentId}
                helperText={errors.departmentId?.message}
              >
                <MenuItem value=''>{isAr ? 'بلا' : 'None'}</MenuItem>
                {departments.map(dept => (
                  <MenuItem key={dept.id} value={dept.id}>
                    {isAr ? dept.nameAr || dept.name : dept.name}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />

          <Controller
            name='auditorIds'
            control={control}
            render={({ field }) => (
              <Autocomplete
                multiple
                options={auditors}
                value={field.value}
                getOptionLabel={o => (isAr ? o.fullNameAr || o.fullName : o.fullName)}
                isOptionEqualToValue={(a, b) => a.id === b.id}
                onChange={(_, newValue) => field.onChange(newValue)}
                renderOption={(props, option) => {
                  const { key: _key, ...liProps } = props

                  return (
                    <li key={option.id} {...liProps}>
                      {isAr ? option.fullNameAr || option.fullName : option.fullName}
                    </li>
                  )
                }}
                renderInput={params => (
                  <TextField {...params} label={t?.form?.auditors || (isAr ? 'المدققون' : 'Auditors')} />
                )}
              />
            )}
          />

          <Box>
            <Typography variant='h6' sx={{ mb: 2 }}>
              {isAr ? 'الملاحظات' : 'Findings'}
            </Typography>
            {fields.map((field, index) => (
              <Card key={field.id} sx={{ mb: 2 }}>
                <CardContent>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <BilingualField
                      label={isAr ? 'الملاحظة' : 'Finding'}
                      enName={`findings.${index}.finding`}
                      arName={`findings.${index}.findingAr`}
                      control={control}
                      enError={errors.findings?.[index]?.finding?.message}
                      arError={errors.findings?.[index]?.findingAr?.message}
                      enRules={{ required: isAr ? 'الملاحظة مطلوبة' : 'Finding is required' }}
                      arRules={{ required: isAr ? 'الملاحظة بالعربية مطلوبة' : 'Arabic finding is required' }}
                      multiline
                      rows={2}
                    />
                    <BilingualField
                      label={isAr ? 'التوصية' : 'Recommendation'}
                      enName={`findings.${index}.recommendation`}
                      arName={`findings.${index}.recommendationAr`}
                      control={control}
                      enError={errors.findings?.[index]?.recommendation?.message}
                      arError={errors.findings?.[index]?.recommendationAr?.message}
                      enRules={{ required: isAr ? 'التوصية مطلوبة' : 'Recommendation is required' }}
                      arRules={{ required: isAr ? 'التوصية بالعربية مطلوبة' : 'Arabic recommendation is required' }}
                      multiline
                      rows={2}
                    />
                    <Button
                      variant='outlined'
                      color='error'
                      onClick={() => remove(index)}
                      startIcon={<i className='ri-delete-bin-line' />}
                    >
                      {isAr ? 'حذف' : 'Remove'}
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            ))}
            <Button
              variant='outlined'
              onClick={() => append({ finding: '', findingAr: '', recommendation: '', recommendationAr: '' })}
              startIcon={<i className='ri-add-line' />}
            >
              {isAr ? 'إضافة ملاحظة' : 'Add Finding'}
            </Button>
          </Box>

          {isEdit && (
            <Controller
              name='status'
              control={control}
              rules={{ required: isAr ? 'الحالة مطلوبة' : 'Status is required' }}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  fullWidth
                  label={t?.form?.status || (isAr ? 'الحالة' : 'Status')}
                  error={!!errors.status}
                  helperText={errors.status?.message}
                >
                  {AUDIT_STATUSES.map(s => (
                    <MenuItem key={s} value={s}>
                      {s}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
          )}
        </DialogContent>

        <Box
          sx={{
            p: 3,
            pt: 2,
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 2,
            borderTop: '1px solid',
            borderColor: 'divider'
          }}
        >
          <Button onClick={handleClose} disabled={saving} variant='outlined' color='secondary' sx={{ px: 3 }}>
            {t?.common?.cancel || (isAr ? 'إلغاء' : 'Cancel')}
          </Button>
          <Button type='submit' disabled={saving} variant='contained' sx={{ px: 3 }}>
            {saving ? <CircularProgress size={22} color='inherit' /> : t?.common?.save || (isAr ? 'حفظ' : 'Save')}
          </Button>
        </Box>
      </form>

      <Dialog
        open={openAuditTypeDialog}
        onClose={() => {
          if (!auditTypeSaving) {
            setOpenAuditTypeDialog(false)
            setAuditTypeFormData({ name: '', nameAr: '', description: '', descriptionAr: '' })
            setAuditTypeError(null)
          }
        }}
        maxWidth='sm'
        fullWidth
        slotProps={{ paper: { sx: { borderRadius: '14px' } } }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            pb: 2,
            borderBottom: '1px solid',
            borderColor: 'divider'
          }}
        >
          <Typography variant='h6' component='span' fontWeight={700}>
            {isAr ? 'إضافة نوع تدقيق' : 'Add Audit Type'}
          </Typography>
          <IconButton
            onClick={() => {
              if (!auditTypeSaving) {
                setOpenAuditTypeDialog(false)
                setAuditTypeFormData({ name: '', nameAr: '', description: '', descriptionAr: '' })
                setAuditTypeError(null)
              }
            }}
            size='small'
            disabled={auditTypeSaving}
          >
            <i className='ri-close-line' />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 3 }}>
          {auditTypeError && (
            <Typography color='error' variant='body2'>
              {auditTypeError}
            </Typography>
          )}

          <Box>
            <Typography variant='caption' sx={{ fontWeight: 600, color: 'text.secondary', mb: 1, display: 'block' }}>
              {isAr ? 'الاسم' : 'Name'}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <TextField
                fullWidth
                placeholder={isAr ? 'الاسم (إنجليزي)' : 'Name (English)'}
                value={auditTypeFormData.name}
                onChange={e => setAuditTypeFormData({ ...auditTypeFormData, name: e.target.value })}
                size='small'
                error={!auditTypeFormData.name.trim() && auditTypeError ? true : false}
              />
              <TextField
                fullWidth
                placeholder={isAr ? 'الاسم (عربي)' : 'Name (Arabic)'}
                value={auditTypeFormData.nameAr}
                onChange={e => setAuditTypeFormData({ ...auditTypeFormData, nameAr: e.target.value })}
                size='small'
                dir='rtl'
                error={!auditTypeFormData.nameAr.trim() && auditTypeError ? true : false}
              />
            </Box>
          </Box>

          <Box>
            <Typography variant='caption' sx={{ fontWeight: 600, color: 'text.secondary', mb: 1, display: 'block' }}>
              {isAr ? 'الوصف' : 'Description'} ({isAr ? 'اختياري' : 'Optional'})
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <TextField
                fullWidth
                placeholder={isAr ? 'الوصف (إنجليزي)' : 'Description (English)'}
                value={auditTypeFormData.description}
                onChange={e => setAuditTypeFormData({ ...auditTypeFormData, description: e.target.value })}
                multiline
                rows={2}
                size='small'
              />
              <TextField
                fullWidth
                placeholder={isAr ? 'الوصف (عربي)' : 'Description (Arabic)'}
                value={auditTypeFormData.descriptionAr}
                onChange={e => setAuditTypeFormData({ ...auditTypeFormData, descriptionAr: e.target.value })}
                multiline
                rows={2}
                size='small'
                dir='rtl'
              />
            </Box>
          </Box>
        </DialogContent>

        <Box
          sx={{
            p: 3,
            pt: 2,
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 2,
            borderTop: '1px solid',
            borderColor: 'divider'
          }}
        >
          <Button
            onClick={() => {
              if (!auditTypeSaving) {
                setOpenAuditTypeDialog(false)
                setAuditTypeFormData({ name: '', nameAr: '', description: '', descriptionAr: '' })
                setAuditTypeError(null)
              }
            }}
            disabled={auditTypeSaving}
            variant='outlined'
            color='secondary'
            sx={{ px: 3 }}
          >
            {isAr ? 'إلغاء' : 'Cancel'}
          </Button>
          <Button onClick={handleCreateAuditType} disabled={auditTypeSaving} variant='contained' sx={{ px: 3 }}>
            {auditTypeSaving ? <CircularProgress size={22} color='inherit' /> : isAr ? 'إضافة' : 'Add'}
          </Button>
        </Box>
      </Dialog>
    </Dialog>
  )
}

export default AuditFormDialog
