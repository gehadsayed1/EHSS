'use client'

import { useEffect, useState } from 'react'

import { useParams } from 'next/navigation'

import { Controller, useForm } from 'react-hook-form'
import {
  Box,
  Button,
  CircularProgress,
  Drawer,
  MenuItem,
  TextField,
  Typography,
  Divider,
  IconButton,
  Autocomplete
} from '@mui/material'
import { toast } from 'react-hot-toast'

import { useDictionary } from '@/contexts/DictionaryContext'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { getUsers } from '@/services/usersService'
import { getProgramsList } from '@/services/training/programs'
import { getSessionsPaged } from '@/services/training/sessions'
import { createCertificate, updateCertificate, type TrainingCertificate } from '@/services/training/certificates'
import type { TrainingProgram, TrainingSession } from '@/types/training'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

interface EmployeeOption { id: string; label: string }
interface SessionOption { id: string; label: string }

interface FormValues {
  employeeId: string
  programId: string
  sessionId: string
  issueDate: Date | null
  expiryDate: Date | null
  notes: string
}

const DEFAULT: FormValues = {
  employeeId: '',
  programId: '',
  sessionId: '',
  issueDate: new Date(),
  expiryDate: null,
  notes: ''
}

interface Props {
  open: boolean
  onClose: () => void
  onRefresh: () => void
  initialData?: TrainingCertificate | null
}

const CertificateFormDrawer = ({ open, onClose, onRefresh, initialData }: Props) => {
  const { lang: locale } = useParams()
  const dictionary = useDictionary()
  const t = (dictionary as any)?.training?.certificates || {}
  const shared = (dictionary as any)?.shared || {}

  const [saving, setSaving] = useState(false)
  const [loadingLookups, setLoadingLookups] = useState(false)
  const [employees, setEmployees] = useState<EmployeeOption[]>([])
  const [programs, setPrograms] = useState<TrainingProgram[]>([])
  const [sessions, setSessions] = useState<SessionOption[]>([])

  const { control, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({ defaultValues: DEFAULT })

  useEffect(() => {
    if (!open) return

    reset({
      employeeId: initialData?.employeeId || '',
      programId: initialData?.programId || '',
      sessionId: initialData?.sessionId || '',
      issueDate: initialData?.issueDate ? new Date(initialData.issueDate) : new Date(),
      expiryDate: initialData?.expiryDate ? new Date(initialData.expiryDate) : null,
      notes: initialData?.notes || ''
    })

    const mapUsers = (list: unknown): EmployeeOption[] => {
      if (!Array.isArray(list)) return []
      const seen = new Set<string>()
      const out: EmployeeOption[] = []

      for (const raw of list as Record<string, unknown>[]) {
        const id = String(raw.id ?? '')

        if (!id || seen.has(id)) continue
        if (raw.isActive === false) continue
        seen.add(id)

        const primary =
          locale === 'ar'
            ? (raw.fullNameAr ?? raw.fullName)
            : (raw.fullName ?? raw.fullNameAr)

        const label = String(primary ?? raw.userName ?? raw.email ?? id)

        out.push({ id, label })
      }

      return out
    }

    const load = async () => {
      setLoadingLookups(true)

      try {
        const [empsR, progsR, sessR] = await Promise.allSettled([
          getUsers(),
          getProgramsList(),

          // لا نفلتر بالحالة فقط «مكتمل» — الـ API قد يستخدم قيمًا مختلفة فيُرجع 0 صفوف
          getSessionsPaged({ page: 1, pageSize: 200 })
        ])

        if (empsR.status === 'fulfilled') {
          setEmployees(mapUsers(empsR.value))
        } else {
          console.error(empsR.reason)
          setEmployees([])
          toast.error(locale === 'ar' ? 'تعذر تحميل الموظفين' : 'Could not load employees')
        }

        if (progsR.status === 'fulfilled') {
          setPrograms(Array.isArray(progsR.value) ? progsR.value : [])
        } else {
          console.error(progsR.reason)
          setPrograms([])
          toast.error(locale === 'ar' ? 'تعذر تحميل البرامج' : 'Could not load programs')
        }

        if (sessR.status === 'fulfilled') {
          const items = sessR.value?.items ?? []

          setSessions(
            items
              .map((s: TrainingSession) => {
                const id = String(s.id ?? '')

                const label =
                  `${s.sessionNumber ?? ''} — ${locale === 'ar' ? (s.programNameAr ?? s.programName) : (s.programName ?? s.programNameAr)}`.trim() ||
                  id

                return { id, label }
              })
              .filter(s => s.id)
          )
        } else {
          console.error(sessR.reason)
          setSessions([])
          toast.error(locale === 'ar' ? 'تعذر تحميل الجلسات' : 'Could not load sessions')
        }
      } finally {
        setLoadingLookups(false)
      }
    }

    void load()
  }, [open, locale, reset, initialData])

  const handleClose = () => {
    if (!saving) {
      reset(DEFAULT)
      onClose()
    }
  }

  const onSubmit = async (data: FormValues) => {
    try {
      setSaving(true)
      const toISO = (d: Date | null) => (d ? d.toISOString() : undefined)

      const payload = {
        employeeId: data.employeeId,
        programId: data.programId,
        sessionId: data.sessionId || '',
        issueDate: toISO(data.issueDate)!,
        expiryDate: toISO(data.expiryDate),
        notes: data.notes ?? ''
      }

      if (initialData?.id) {
        await updateCertificate({ id: initialData.id, ...payload })
      } else {
        await createCertificate(payload)
      }

      toast.success(
        shared.messages?.success ||
          (initialData?.id
            ? locale === 'ar'
              ? 'تم تحديث الشهادة بنجاح'
              : 'Certificate updated'
            : locale === 'ar'
              ? 'تم الإصدار بنجاح'
              : 'Certificate issued')
      )
      reset(DEFAULT)
      onClose()
      onRefresh()
    } catch (e: any) {
      console.error(e)
      const msg = e.response?.data?.message || e.response?.data?.title || e.message

      toast.error(msg || shared.messages?.error || 'Failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Drawer
      anchor={locale === 'ar' ? 'left' : 'right'}
      open={open}
      onClose={handleClose}
      PaperProps={{ sx: { width: { xs: '100%', sm: 440 } } }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 3, py: 2.5, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Typography variant='h6' fontWeight={700}>
          {initialData?.id
            ? t.editCertificate || (locale === 'ar' ? 'تعديل الشهادة' : 'Edit Certificate')
            : t.issue || (locale === 'ar' ? 'إصدار شهادة' : 'Issue Certificate')}
        </Typography>
        <IconButton onClick={handleClose} disabled={saving} size='small'>
          <i className='ri-close-line' />
        </IconButton>
      </Box>

      <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <Box sx={{ flex: 1, overflowY: 'auto', px: 3, py: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Employee */}
          <Controller
            name='employeeId'
            control={control}
            rules={{ required: locale === 'ar' ? 'الموظف مطلوب' : 'Employee is required' }}
            render={({ field }) => (
              <Autocomplete
                fullWidth
                disabled={loadingLookups}
                options={employees}
                getOptionLabel={opt => opt.label}
                isOptionEqualToValue={(opt, val) => opt.id === val.id}
                value={employees.find(e => e.id === field.value) ?? null}
                onChange={(_, newVal) => field.onChange(newVal?.id || '')}
                noOptionsText={locale === 'ar' ? 'لا توجد نتائج' : 'No options'}
                renderInput={params => (
                  <TextField
                    {...params}
                    label={t.employee || (locale === 'ar' ? 'الموظف' : 'Employee')}
                    error={!!errors.employeeId}
                    helperText={
                      errors.employeeId?.message ||
                      (!loadingLookups && employees.length === 0
                        ? (locale === 'ar' ? 'لا يوجد موظفون' : 'No employees available')
                        : undefined)
                    }
                  />
                )}
              />
            )}
          />

          {/* Program */}
          <Controller
            name='programId'
            control={control}
            rules={{ required: locale === 'ar' ? 'البرنامج مطلوب' : 'Program is required' }}
            render={({ field }) => (
              <Autocomplete
                fullWidth
                disabled={loadingLookups}
                options={programs}
                getOptionLabel={p =>
                  (locale === 'ar' ? (p.nameAr?.trim() || p.name?.trim()) : (p.name?.trim() || p.nameAr?.trim())) ||
                  p.programNumber ||
                  '—'
                }
                isOptionEqualToValue={(opt, val) => opt.id === val.id}
                value={programs.find(p => p.id === field.value) ?? null}
                onChange={(_, newVal) => field.onChange(newVal?.id || '')}
                noOptionsText={locale === 'ar' ? 'لا توجد نتائج' : 'No options'}
                renderInput={params => (
                  <TextField
                    {...params}
                    label={t.program || (locale === 'ar' ? 'البرنامج التدريبي' : 'Training Program')}
                    error={!!errors.programId}
                    helperText={
                      errors.programId?.message ||
                      (!loadingLookups && programs.length === 0
                        ? (locale === 'ar' ? 'لا توجد برامج' : 'No programs available')
                        : undefined)
                    }
                  />
                )}
              />
            )}
          />

          {/* Session (optional) */}
          <Controller
            name='sessionId'
            control={control}
            render={({ field }) => (
              <Autocomplete
                fullWidth
                disabled={loadingLookups}
                options={sessions}
                getOptionLabel={opt => opt.label}
                isOptionEqualToValue={(opt, val) => opt.id === val.id}
                value={sessions.find(s => s.id === field.value) ?? null}
                onChange={(_, newVal) => field.onChange(newVal?.id || '')}
                noOptionsText={locale === 'ar' ? 'لا توجد نتائج' : 'No options'}
                renderInput={params => (
                  <TextField
                    {...params}
                    label={t.session || (locale === 'ar' ? 'الدورة التدريبية (اختياري)' : 'Training Session (optional)')}
                    helperText={
                      !loadingLookups && sessions.length === 0
                        ? (locale === 'ar' ? 'لا توجد جلسات' : 'No sessions available')
                        : undefined
                    }
                  />
                )}
              />
            )}
          />

          <Divider />

          {/* Dates */}
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
            <Controller
              name='issueDate'
              control={control}
              rules={{ required: locale === 'ar' ? 'تاريخ الإصدار مطلوب' : 'Issue date is required' }}
              render={({ field }) => (
                <AppReactDatepicker
                  selected={field.value}
                  onChange={d => field.onChange(d)}
                  dateFormat='dd/MM/yyyy'
                  customInput={
                    <TextField
                      fullWidth
                      label={t.issueDate || (locale === 'ar' ? 'تاريخ الإصدار' : 'Issue Date')}
                      error={!!errors.issueDate}
                      helperText={errors.issueDate?.message as string}
                    />
                  }
                />
              )}
            />
            <Controller
              name='expiryDate'
              control={control}
              render={({ field }) => (
                <AppReactDatepicker
                  selected={field.value}
                  onChange={d => field.onChange(d)}
                  dateFormat='dd/MM/yyyy'
                  isClearable
                  customInput={
                    <TextField
                      fullWidth
                      label={t.expiryDate || (locale === 'ar' ? 'تاريخ الانتهاء' : 'Expiry Date')}
                    />
                  }
                />
              )}
            />
          </Box>

          {/* Notes */}
          <Controller
            name='notes'
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                multiline
                rows={3}
                fullWidth
                label={shared.notes || (locale === 'ar' ? 'ملاحظات' : 'Notes')}
              />
            )}
          />

        </Box>

        {/* Footer */}
        <Box sx={{ px: 3, py: 2.5, borderTop: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
          <Button onClick={handleClose} disabled={saving} variant='outlined' color='secondary'>
            {shared.cancel || (locale === 'ar' ? 'إلغاء' : 'Cancel')}
          </Button>
          <PermissionGate permission={PERMISSIONS.TRAINING_CERTIFICATES.CREATE}>
            <Button type='submit' disabled={saving} variant='contained'>
              {saving ? (
                <CircularProgress size={22} color='inherit' />
              ) : initialData?.id ? (
                t.save || (locale === 'ar' ? 'حفظ' : 'Save')
              ) : (
                t.issue || (locale === 'ar' ? 'إصدار' : 'Issue')
              )}
            </Button>
          </PermissionGate>
        </Box>
      </form>
    </Drawer>
  )
}

export default CertificateFormDrawer
