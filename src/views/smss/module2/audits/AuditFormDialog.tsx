'use client'

import { useEffect, useState } from 'react'

import { useRouter } from 'next/navigation'

import { Controller, useForm } from 'react-hook-form'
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
  Autocomplete
} from '@mui/material'

import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import { useLocale } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import { createAudit, updateAudit } from '@/services/operations-safety-services/audits'
import type {
  AuditListItemDTO,
  AuditTemplateListItemDTO,
  UserType
} from '@/services/operations-safety-services/audits/types'
import type { Department } from '@/server/queries/lookupQueries'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'

interface AuditFormDialogProps {
  open: boolean
  onClose: () => void
  selectedAudit: AuditListItemDTO | null
  auditors: UserType[]
  departments: Department[]
  templates: AuditTemplateListItemDTO[]
}

interface FormValues {
  templateId: string
  auditDate: Date
  departmentId: string
  auditorIds: UserType[]
  status: string
}

const AUDIT_STATUSES = ['Draft', 'Scheduled', 'In Progress', 'Closed', 'Cancelled']

const AuditFormDialog = ({ open, onClose, selectedAudit, auditors, departments, templates }: AuditFormDialogProps) => {
  const router = useRouter()
  const t = useAuditTranslations()
  const locale = useLocale()
  const isAr = locale === 'ar'
  const isEdit = !!selectedAudit

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<FormValues>({
    defaultValues: {
      templateId: '',
      auditDate: new Date(),
      departmentId: '',
      auditorIds: [],
      status: 'Draft'
    }
  })

  useEffect(() => {
    if (open) {
      setError(null)
      if (selectedAudit) {
        const matchedAuditors = auditors.filter(a =>
          (selectedAudit as any).auditorIds?.includes(a.id)
        )

        reset({
          templateId: selectedAudit.templateId || '',
          auditDate: selectedAudit.auditDate ? new Date(selectedAudit.auditDate) : new Date(),
          departmentId: selectedAudit.departmentId || '',
          auditorIds: matchedAuditors,
          status: selectedAudit.statusName || 'Draft'
        })
      } else {
        reset({
          templateId: '',
          auditDate: new Date(),
          departmentId: '',
          auditorIds: [],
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
          auditDate: data.auditDate.toISOString(),
          departmentId: data.departmentId,
          auditorIds: data.auditorIds.map(a => a.id),
          externalAuditorIds: [],
          status: data.status
        })
      } else {
        await createAudit({
          templateId: data.templateId,
          auditDate: data.auditDate.toISOString(),
          departmentId: data.departmentId || undefined,
          auditorIds: data.auditorIds.map(a => a.id)
        })
      }

      router.refresh()
      onClose()
    } catch (err: any) {
      const msg =
        err?.response?.data?.errors
          ? Object.values(err.response.data.errors).flat().join(' | ')
          : err?.response?.data?.message || err?.response?.data?.title || err?.message
      setError(msg || (isAr ? 'حدث خطأ' : 'An error occurred'))
    } finally {
      setSaving(false)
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

          {!isEdit && (
            <Controller
              name='templateId'
              control={control}
              rules={{ required: isAr ? 'القالب مطلوب' : 'Template is required' }}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  fullWidth
                  label={t?.form?.template || (isAr ? 'القالب' : 'Template')}
                  error={!!errors.templateId}
                  helperText={errors.templateId?.message}
                >
                  {templates.map(tpl => (
                    <MenuItem key={tpl.id} value={tpl.id}>
                      {isAr ? tpl.nameAr : tpl.name}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
          )}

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
                  <TextField
                    {...params}
                    label={t?.form?.auditors || (isAr ? 'المدققون' : 'Auditors')}
                  />
                )}
              />
            )}
          />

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
    </Dialog>
  )
}

export default AuditFormDialog
