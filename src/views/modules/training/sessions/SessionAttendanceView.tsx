'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'

import { useParams } from 'next/navigation'

import {
  Box,
  Button,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  CircularProgress,
  Card,
  CardContent,
  Chip,
  IconButton
} from '@mui/material'
import { toast } from 'react-hot-toast'

import Link from '@/components/Link'
import { useDictionary } from '@/contexts/DictionaryContext'
import { getAttendancesBySession } from '@/services/training/attendance'
import { getEmployeesAll } from '@/services/employeesService'
import {
  TRAINEE_RATING_CODES,
  buildTraineeRatingMeta,
  type TrainingAttendance
} from '@/types/training'

import AttendanceFormDialog from './AttendanceFormDialog'
import AttendanceEvaluationDialog from './AttendanceEvaluationDialog'

const ATTENDANCE_STATUS_CODES = ['Present', 'Absent', 'Excused'] as const

type EmployeeOption = { id: string; label: string }

export type SessionAttendanceViewProps = {

  /** When set (e.g. inside a dialog), overrides route param `id`. */
  sessionId?: string

  /** When set, hides “back to session” — parent provides close (e.g. dialog X). */
  onEmbeddedClose?: () => void
}

const SessionAttendanceView = ({ sessionId: sessionIdProp, onEmbeddedClose }: SessionAttendanceViewProps = {}) => {
  const params = useParams()
  const locale = params.lang as string
  const sessionId = sessionIdProp ?? (params.id as string)
  const dictionary = useDictionary()
  const t = (dictionary as any)?.training?.sessions || {}
  const tAtt = (dictionary as any)?.training?.attendance || {}
  const tTr = (dictionary as any)?.training?.traineeRating || {}
  const shared = (dictionary as any)?.shared || {}

  const attendanceStatusMeta: Record<
    (typeof ATTENDANCE_STATUS_CODES)[number],
    { label: string; desc: string; color: 'success' | 'error' | 'warning' }
  > = useMemo(
    () => ({
      Present: {
        label: tAtt.present || 'Present',
        desc: tAtt.presentDesc || 'The employee attended the session',
        color: 'success'
      },
      Absent: {
        label: tAtt.absent || 'Absent',
        desc: tAtt.absentDesc || 'The employee was absent from the session',
        color: 'error'
      },
      Excused: {
        label: tAtt.excused || 'Excused',
        desc: tAtt.excusedDesc || 'The employee is excused from the absence',
        color: 'warning'
      }
    }),
    [tAtt.absent, tAtt.absentDesc, tAtt.excused, tAtt.excusedDesc, tAtt.present, tAtt.presentDesc]
  )

  const traineeRatingMeta = useMemo(() => buildTraineeRatingMeta(tTr), [
    tTr.fiveStars,
    tTr.fiveStarsDesc,
    tTr.fourStars,
    tTr.fourStarsDesc,
    tTr.oneStar,
    tTr.oneStarDesc,
    tTr.threeStars,
    tTr.threeStarsDesc,
    tTr.twoStars,
    tTr.twoStarsDesc
  ])

  const [rows, setRows] = useState<TrainingAttendance[]>([])
  const [loading, setLoading] = useState(true)
  const [employees, setEmployees] = useState<EmployeeOption[]>([])

  const [formOpen, setFormOpen] = useState(false)
  const [evalOpen, setEvalOpen] = useState(false)
  const [evalRecord, setEvalRecord] = useState<TrainingAttendance | null>(null)

  const load = useCallback(async () => {
    if (!sessionId) return

    try {
      setLoading(true)
      const data = await getAttendancesBySession(sessionId)

      setRows(data)
    } catch (error) {
      console.error(error)
      toast.error(t.loadFailed || 'Failed to load attendance')
    } finally {
      setLoading(false)
    }
  }, [sessionId, t.loadFailed])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    let cancelled = false

    void (async () => {
      try {
        const list = await getEmployeesAll()

        if (cancelled) return
        const seen = new Set<string>()
        const opts: EmployeeOption[] = []

        for (const e of list as Record<string, unknown>[]) {
          const id = String((e as { id?: string | number }).id ?? '')

          if (!id || seen.has(id)) continue
          seen.add(id)

          const label = String(
            (e as { fullName?: string }).fullName ||
              (e as { name?: string }).name ||
              (e as { email?: string }).email ||
              id
          )

          opts.push({ id, label })
        }

        setEmployees(opts)
      } catch (e) {
        console.error(e)
      }
    })()


return () => {
      cancelled = true
    }
  }, [])

  const existingEmployeeIds = useMemo(() => new Set(rows.map(r => r.employeeId)), [rows])

  const openEvaluation = (row: TrainingAttendance) => {
    setEvalRecord(row)
    setEvalOpen(true)
  }

  const formatTime = (isoString?: string) => {
    if (!isoString) return '—'

    try {
      const d = new Date(isoString)


return d.toLocaleTimeString(locale === 'ar' ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' })
    } catch {
      return isoString
    }
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {!onEmbeddedClose ? (
        <Button
          component={Link}
          href={`/${locale}/training/sessions/${sessionId}`}
          variant='text'
          startIcon={<i className='ri-arrow-left-line' />}
          sx={{ alignSelf: 'flex-start', fontWeight: 600 }}
        >
          {t.backToSession || 'Back to session'}
        </Button>
      ) : null}

      {!onEmbeddedClose ? (
        <Typography variant='h5' fontWeight={800}>
          {t.openAttendance || 'Attendance'}
        </Typography>
      ) : null}

      <Card
        variant='outlined'
        elevation={0}
        sx={{
          borderRadius: onEmbeddedClose ? 0 : 2,
          ...(onEmbeddedClose
            ? {
                border: 'none',
                boxShadow: 'none',
                bgcolor: 'transparent',
                backgroundImage: 'none'
              }
            : {})
        }}
      >
        <CardContent sx={{ p: onEmbeddedClose ? 0 : undefined, '&:last-child': { pb: onEmbeddedClose ? 0 : undefined }, pt: { xs: 3, sm: 4 }, pb: { xs: 3, sm: 4 } }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography variant='subtitle2' fontWeight={700} sx={{ mb: 1 }}>
                {t.addParticipants || (locale === 'ar' ? 'إضافة متدربين للجلسة' : 'Add employees to session')}
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                {t.addParticipantsHelper || (locale === 'ar' ? 'تسجيل حضور كل متدرب على حدة، بما في ذلك الوقت والتوقيع.' : 'Register individual employee attendance, including time and signature.')}
              </Typography>
            </Box>
            <Button
              variant='contained'
              startIcon={<i className='ri-user-add-line' />}
              onClick={() => setFormOpen(true)}
              sx={{ whiteSpace: 'nowrap' }}
            >
              {t.addAttendance || (locale === 'ar' ? 'إضافة حضور' : 'Add Attendance')}
            </Button>
          </Box>
        </CardContent>
      </Card>

      {rows.length === 0 ? (
        <Typography color='text.secondary'>{t.noAttendanceRows || (locale === 'ar' ? 'لا توجد سجلات حضور لهذه الدورة حتى الآن.' : 'No attendance records for this session yet.')}</Typography>
      ) : (
        <Table size='small' sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1, overflow: 'hidden' }}>
          <TableHead sx={{ bgcolor: 'action.hover' }}>
            <TableRow>
              <TableCell>{t.attendee || 'Attendee'}</TableCell>
              <TableCell>{t.status || 'Status'}</TableCell>
              <TableCell>{tAtt.time || (locale === 'ar' ? 'وقت الحضور' : 'Time')}</TableCell>
              <TableCell>{t.traineeRatingColumn || 'Trainee rating'}</TableCell>
              <TableCell>{locale === 'ar' ? 'الدرجات' : 'Scores'}</TableCell>
              <TableCell align='right'>{shared.actions || 'Actions'}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map(row => {
              const statusKey = String(row.status ?? 'Present') as keyof typeof attendanceStatusMeta
              const statusData = attendanceStatusMeta[statusKey] || { label: statusKey, color: 'default' }

              const ratingKey = row.rating as keyof typeof traineeRatingMeta
              const ratingLabel = ratingKey && traineeRatingMeta[ratingKey] ? traineeRatingMeta[ratingKey].label : '—'

              return (
                <TableRow key={row.id}>
                  <TableCell sx={{ fontWeight: 500 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {row.employeeName || row.employeeId}
                      {row.signature && (
                        <i className='ri-quill-pen-line text-success' title={locale === 'ar' ? 'تم التوقيع' : 'Signed'} />
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip label={statusData.label} color={statusData.color as any} size='small' variant='tonal' />
                  </TableCell>
                  <TableCell>{formatTime(row.attendanceTime)}</TableCell>
                  <TableCell>{ratingLabel}</TableCell>
                  <TableCell>
                    {(row.preTestScore != null || row.postTestScore != null) ? (
                      <Typography variant='caption' sx={{ whiteSpace: 'nowrap' }}>
                        {row.preTestScore ?? '-'} / {row.postTestScore ?? '-'}
                      </Typography>
                    ) : '—'}
                  </TableCell>
                  <TableCell align='right'>
                    <IconButton size='small' color='primary' onClick={() => openEvaluation(row)} title={tAtt.evaluateAttendance || (locale === 'ar' ? 'تقييم' : 'Evaluate')}>
                      <i className='ri-edit-line' />
                    </IconButton>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      )}

      <AttendanceFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onRefresh={load}
        sessionId={sessionId}
        employees={employees}
        existingEmployeeIds={existingEmployeeIds}
      />

      <AttendanceEvaluationDialog
        open={evalOpen}
        onClose={() => setEvalOpen(false)}
        onRefresh={load}
        record={evalRecord}
      />

    </Box>
  )
}

export default SessionAttendanceView
