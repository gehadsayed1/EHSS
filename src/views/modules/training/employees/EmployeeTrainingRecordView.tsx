'use client'

import { useCallback, useEffect, useState } from 'react'

import { useParams, useRouter } from 'next/navigation'

import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography
} from '@mui/material'
import { toast } from 'react-hot-toast'

import Link from '@/components/Link'
import { useDictionary } from '@/contexts/DictionaryContext'
import { getEmployeeTrainingRecord } from '@/services/training/employeeRecord'
import type { EmployeeTrainingRecord } from '@/types/training/employeeRecord'
import type { TrainingAttendance } from '@/types/training/attendance'

const EmployeeTrainingRecordView = () => {
  const params = useParams()
  const router = useRouter()
  const locale = params.lang as string
  const employeeId = params.id as string
  const dictionary = useDictionary()
  const t = (dictionary as any)?.training?.employeeRecord || {}
  const shared = (dictionary as any)?.shared || {}

  const [record, setRecord] = useState<EmployeeTrainingRecord | null>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    if (!employeeId) return

    try {
      setLoading(true)
      const data = await getEmployeeTrainingRecord(employeeId)

      setRecord(data)
    } catch (e) {
      console.error(e)
      toast.error(t.loadFailed || (locale === 'ar' ? 'تعذر تحميل السجل' : 'Failed to load record'))
      setRecord(null)
    } finally {
      setLoading(false)
    }
  }, [employeeId, locale, t.loadFailed])

  useEffect(() => {
    void load()
  }, [load])

  const formatDate = (iso?: string) => {
    if (!iso) return '—'

    return new Date(iso).toLocaleDateString(locale === 'ar' ? 'ar-EG' : undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (!record) {
    return (
      <Box sx={{ py: 8, textAlign: 'center' }}>
        <Typography color='error' fontWeight={600}>
          {t.notFound || (locale === 'ar' ? 'تعذر عرض السجل' : 'Could not load this record')}
        </Typography>
        <Button component={Link} href={`/${locale}/training/dashboard`} sx={{ mt: 2 }}>
          {t.back || (locale === 'ar' ? 'العودة' : 'Back')}
        </Button>
      </Box>
    )
  }

  const certs = record.certificates ?? []
  const att = record.attendances ?? []
  const categories = record.trainingByCategory ? Object.entries(record.trainingByCategory) : []

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, flexWrap: 'wrap' }}>
        <IconButton
          component={Link}
          href={`/${locale}/training/dashboard`}
          sx={{ bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider' }}
          aria-label={t.back || 'Back'}
        >
          <i className='ri-arrow-left-line' />
        </IconButton>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant='h5' color='text.secondary' fontWeight={800} sx={{ lineHeight: 1.2 }}>
            {t.title || (locale === 'ar' ? 'سجل تدريبي للموظف' : 'Employee Training Record')}
          </Typography>
          <Typography variant='h4' fontWeight={800} sx={{ mt: 0.5 }}>
            {record.employeeName || record.employeeId}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }}>
            {t.subtitle || (locale === 'ar' ? 'ملخص التدريب والشهادات والحضور' : 'Training hours, certificates, and attendance')}
          </Typography>
        </Box>
      </Box>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card variant='outlined' sx={{ height: '100%', borderRadius: 2 }}>
            <CardContent>
              <Typography variant='caption' color='text.secondary' fontWeight={700}>
                {t.totalHours || (locale === 'ar' ? 'إجمالي ساعات التدريب' : 'Total training hours')}
              </Typography>
              <Typography variant='h4' fontWeight={800} sx={{ mt: 1 }}>
                {record.totalTrainingHours ?? '—'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card variant='outlined' sx={{ height: '100%', borderRadius: 2 }}>
            <CardContent>
              <Typography variant='caption' color='text.secondary' fontWeight={700}>
                {t.totalCertificates || (locale === 'ar' ? 'عدد الشهادات' : 'Certificates')}
              </Typography>
              <Typography variant='h4' fontWeight={800} sx={{ mt: 1 }}>
                {record.totalCertificates ?? certs.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card variant='outlined' sx={{ height: '100%', borderRadius: 2 }}>
            <CardContent>
              <Typography variant='caption' color='text.secondary' fontWeight={700}>
                {t.byCategory || (locale === 'ar' ? 'حسب التصنيف' : 'By category')}
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 1.5 }}>
                {categories.length === 0 ? (
                  <Typography variant='body2' color='text.secondary'>
                    —
                  </Typography>
                ) : (
                  categories.map(([name, count]) => (
                    <Chip key={name} size='small' variant='tonal' color='primary' label={`${name}: ${count}`} sx={{ fontWeight: 600 }} />
                  ))
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Divider />

      <Typography variant='h6' fontWeight={700}>
        {t.activeCertificates || (locale === 'ar' ? 'الشهادات' : 'Certificates')}
      </Typography>
      {certs.length === 0 ? (
        <Typography color='text.secondary'>{t.emptyCertificates || (locale === 'ar' ? 'لا توجد شهادات' : 'No certificates')}</Typography>
      ) : (
        <Card variant='outlined'>
          <Table size='small'>
            <TableHead sx={{ bgcolor: 'action.hover' }}>
              <TableRow>
                <TableCell>{t.certNumber || (locale === 'ar' ? 'رقم الشهادة' : 'Certificate #')}</TableCell>
                <TableCell>{t.program || (locale === 'ar' ? 'البرنامج' : 'Program')}</TableCell>
                <TableCell>{t.issueDate || (locale === 'ar' ? 'تاريخ الإصدار' : 'Issue')}</TableCell>
                <TableCell>{t.expiryDate || (locale === 'ar' ? 'الانتهاء' : 'Expiry')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {certs.map(c => (
                <TableRow
                  key={c.id}
                  hover
                  sx={{ cursor: c.id ? 'pointer' : 'default' }}
                  onClick={() => {
                    if (c.id) router.push(`/${locale}/training/certificates/${c.id}`)
                  }}
                >
                  <TableCell sx={{ fontWeight: 600 }}>{c.certificateNumber || c.id || '—'}</TableCell>
                  <TableCell>{c.programName || '—'}</TableCell>
                  <TableCell>{formatDate(c.issueDate)}</TableCell>
                  <TableCell>{formatDate(c.expiryDate)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <Typography variant='h6' fontWeight={700} sx={{ mt: 1 }}>
        {t.history || (locale === 'ar' ? 'سجل الحضور' : 'Attendance history')}
      </Typography>
      {att.length === 0 ? (
        <Typography color='text.secondary'>{t.emptyAttendances || (locale === 'ar' ? 'لا توجد سجلات حضور' : 'No attendance records')}</Typography>
      ) : (
        <Card variant='outlined'>
          <Table size='small'>
            <TableHead sx={{ bgcolor: 'action.hover' }}>
              <TableRow>
                <TableCell>{t.session || (locale === 'ar' ? 'الجلسة' : 'Session')}</TableCell>
                <TableCell>{t.status || (locale === 'ar' ? 'الحالة' : 'Status')}</TableCell>
                <TableCell>{t.attendanceTime || (locale === 'ar' ? 'وقت الحضور' : 'Attendance time')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {att.map(row => {
                const ext = row as TrainingAttendance & { programName?: string; sessionName?: string; sessionNumber?: string }
                const sessionLabel =
                  ext.sessionNumber || ext.sessionName || ext.programName || row.sessionId

                return (
                  <TableRow key={row.id}>
                    <TableCell>{String(sessionLabel)}</TableCell>
                    <TableCell>{String(row.status ?? '—')}</TableCell>
                    <TableCell>{formatDate(row.attendanceTime)}</TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </Card>
      )}
    </Box>
  )
}

export default EmployeeTrainingRecordView
