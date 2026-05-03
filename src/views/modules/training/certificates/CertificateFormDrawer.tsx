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
  IconButton
} from '@mui/material'
import { toast } from 'react-hot-toast'

import { useDictionary } from '@/contexts/DictionaryContext'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { getEmployeesAll } from '@/services/employeesService'
import { getProgramsList } from '@/services/training/programs'
import { getSessionsPaged } from '@/services/training/sessions'
import {
  createCertificate,
  generateCertificateNumber,
  uploadCertificateFile
} from '@/services/training/certificates'
import type { TrainingProgram } from '@/types/training'

interface EmployeeOption { id: string; label: string }
interface SessionOption { id: string; label: string }

interface FormValues {
  employeeId: string
  programId: string
  sessionId: string
  issueDate: Date | null
  expiryDate: Date | null
  notes: string
  file: File | null
}

const DEFAULT: FormValues = {
  employeeId: '',
  programId: '',
  sessionId: '',
  issueDate: new Date(),
  expiryDate: null,
  notes: '',
  file: null
}

interface Props {
  open: boolean
  onClose: () => void
  onRefresh: () => void
}

const CertificateFormDrawer = ({ open, onClose, onRefresh }: Props) => {
  const { lang: locale } = useParams()
  const dictionary = useDictionary()
  const t = (dictionary as any)?.training?.certificates || {}
  const shared = (dictionary as any)?.shared || {}

  const [saving, setSaving] = useState(false)
  const [certNumber, setCertNumber] = useState('')
  const [employees, setEmployees] = useState<EmployeeOption[]>([])
  const [programs, setPrograms] = useState<TrainingProgram[]>([])
  const [sessions, setSessions] = useState<SessionOption[]>([])
  const [loadingNum, setLoadingNum] = useState(false)

  const { control, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({ defaultValues: DEFAULT })

  useEffect(() => {
    if (!open) return

    reset(DEFAULT)
    setCertNumber('')

    // Load dropdown data + generate cert number in parallel
    setLoadingNum(true)
    Promise.all([
      getEmployeesAll().then((list: any[]) =>
        list.map(e => ({ id: String(e.id ?? ''), label: String(e.fullName || e.name || e.email || e.id) }))
      ),
      getProgramsList(),
      getSessionsPaged({ page: 1, pageSize: 200, status: '2' }).then(r => r.items || []),
      generateCertificateNumber()
    ])
      .then(([emps, progs, sess, num]) => {
        setEmployees(emps)
        setPrograms(progs)
        setSessions(sess.map((s: any) => ({
          id: s.id,
          label: `${s.sessionNumber || ''} — ${locale === 'ar' ? (s.programNameAr || s.programName) : s.programName}`.trim()
        })))
        setCertNumber(String(num))
      })
      .catch(console.error)
      .finally(() => setLoadingNum(false))
  }, [open, locale, reset])

  const handleClose = () => {
    if (!saving) {
      reset(DEFAULT)
      onClose()
    }
  }

  const onSubmit = async (data: FormValues) => {
    try {
      setSaving(true)
      const pad = (n: number) => String(n).padStart(2, '0')

      const toISO = (d: Date | null) =>
        d ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T00:00:00` : undefined

      const cert = await createCertificate({
        employeeId: data.employeeId,
        programId: data.programId,
        sessionId: data.sessionId || undefined,
        issueDate: toISO(data.issueDate)!,
        expiryDate: toISO(data.expiryDate),
        notes: data.notes || undefined
      })

      if (data.file) {
        try {
          await uploadCertificateFile(cert.id, data.file)
        } catch (e) {
          console.error('File upload failed:', e)
          toast.error(locale === 'ar' ? 'تم الإنشاء لكن فشل رفع الملف' : 'Created but file upload failed')
        }
      }

      toast.success(shared.messages?.success || (locale === 'ar' ? 'تم الإصدار بنجاح' : 'Certificate issued'))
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
          {t.issue || (locale === 'ar' ? 'إصدار شهادة' : 'Issue Certificate')}
        </Typography>
        <IconButton onClick={handleClose} disabled={saving} size='small'>
          <i className='ri-close-line' />
        </IconButton>
      </Box>

      <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <Box sx={{ flex: 1, overflowY: 'auto', px: 3, py: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Auto-generated number */}
          <TextField
            label={t.certNumber || (locale === 'ar' ? 'رقم الشهادة' : 'Certificate Number')}
            value={loadingNum ? '...' : certNumber}
            disabled
            fullWidth
            InputProps={{ readOnly: true }}
          />

          {/* Employee */}
          <Controller
            name='employeeId'
            control={control}
            rules={{ required: locale === 'ar' ? 'الموظف مطلوب' : 'Employee is required' }}
            render={({ field }) => (
              <TextField
                {...field}
                select
                fullWidth
                label={t.employee || (locale === 'ar' ? 'الموظف' : 'Employee')}
                error={!!errors.employeeId}
                helperText={errors.employeeId?.message}
              >
                {employees.map(e => (
                  <MenuItem key={e.id} value={e.id}>{e.label}</MenuItem>
                ))}
              </TextField>
            )}
          />

          {/* Program */}
          <Controller
            name='programId'
            control={control}
            rules={{ required: locale === 'ar' ? 'البرنامج مطلوب' : 'Program is required' }}
            render={({ field }) => (
              <TextField
                {...field}
                select
                fullWidth
                label={t.program || (locale === 'ar' ? 'البرنامج التدريبي' : 'Training Program')}
                error={!!errors.programId}
                helperText={errors.programId?.message}
              >
                {programs.map(p => (
                  <MenuItem key={p.id} value={p.id}>
                    {locale === 'ar' ? (p.titleAr || p.title) : p.title}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />

          {/* Session (optional) */}
          <Controller
            name='sessionId'
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                select
                fullWidth
                label={t.session || (locale === 'ar' ? 'الدورة التدريبية (اختياري)' : 'Training Session (optional)')}
              >
                <MenuItem value=''><em>{locale === 'ar' ? 'بدون' : 'None'}</em></MenuItem>
                {sessions.map(s => (
                  <MenuItem key={s.id} value={s.id}>{s.label}</MenuItem>
                ))}
              </TextField>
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

          {/* File upload */}
          <Controller
            name='file'
            control={control}
            render={({ field: { onChange, value } }) => (
              <Box>
                <Typography variant='caption' color='text.secondary' display='block' sx={{ mb: 1 }}>
                  {t.uploadFile || (locale === 'ar' ? 'رفع ملف الشهادة (اختياري)' : 'Upload Certificate File (optional)')}
                </Typography>
                <Button
                  component='label'
                  variant='outlined'
                  startIcon={<i className='ri-upload-line' />}
                  fullWidth
                >
                  {value ? (value as File).name : (locale === 'ar' ? 'اختر ملف PDF' : 'Choose PDF file')}
                  <input
                    type='file'
                    hidden
                    accept='.pdf,image/*'
                    onChange={e => onChange(e.target.files?.[0] || null)}
                  />
                </Button>
              </Box>
            )}
          />
        </Box>

        {/* Footer */}
        <Box sx={{ px: 3, py: 2.5, borderTop: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
          <Button onClick={handleClose} disabled={saving} variant='outlined' color='secondary'>
            {shared.cancel || (locale === 'ar' ? 'إلغاء' : 'Cancel')}
          </Button>
          <Button type='submit' disabled={saving} variant='contained'>
            {saving ? <CircularProgress size={22} color='inherit' /> : (t.issue || (locale === 'ar' ? 'إصدار' : 'Issue'))}
          </Button>
        </Box>
      </form>
    </Drawer>
  )
}

export default CertificateFormDrawer
