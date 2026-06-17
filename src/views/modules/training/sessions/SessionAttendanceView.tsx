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
  TableContainer,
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
import { getEmployeesWithUserLookup } from '@/services/employeesService'
import { getUsers } from '@/services/usersService'
import { buildTraineeRatingMeta, traineeRatingFromApi, type TrainingAttendance } from '@/types/training'

import AttendanceBulkAddDialog from './AttendanceBulkAddDialog'
import AttendanceFormDialog, { type AttendanceParticipantOption } from './AttendanceFormDialog'
import AttendanceEvaluationDialog from './AttendanceEvaluationDialog'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

const ATTENDANCE_STATUS_CODES = ['Present', 'Absent', 'Excused'] as const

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
  const [formParticipants, setFormParticipants] = useState<AttendanceParticipantOption[]>([])
  const [bulkParticipants, setBulkParticipants] = useState<AttendanceParticipantOption[]>([])

  const [formOpen, setFormOpen] = useState(false)
  const [bulkOpen, setBulkOpen] = useState(false)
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
        const [usersList, employeesList] = await Promise.all([getUsers(), getEmployeesWithUserLookup()])

        if (cancelled) return

        // 1. Form Participants (from /Users)
        const fSeen = new Set<string>()
        const fOpts: AttendanceParticipantOption[] = []

        for (const row of usersList) {
          const employeeId = (row.employeeId || row.id).trim()

          if (!employeeId || fSeen.has(employeeId)) continue
          fSeen.add(employeeId)

          const nAr = row.fullNameAr?.trim()
          const nEn = row.fullName?.trim()
          const label = locale === 'ar' ? nAr || nEn : nEn || nAr

          if (!label) continue

          fOpts.push({ userId: row.id, employeeId, label })
        }

        fOpts.sort((a, b) => a.label.localeCompare(b.label, locale === 'ar' ? 'ar' : 'en', { sensitivity: 'base' }))
        setFormParticipants(fOpts)

        // 2. Bulk Participants (from Employees Lookup)
        const bSeen = new Set<string>()
        const bOpts: AttendanceParticipantOption[] = []

        for (const row of employeesList) {
          const employeeId = String(row.id).trim()

          if (!employeeId || bSeen.has(employeeId)) continue
          bSeen.add(employeeId)

          const nAr = row.nameAr?.trim()
          const nEn = row.name?.trim()
          const label = locale === 'ar' ? nAr || nEn : nEn || nAr

          if (!label) continue

          bOpts.push({ userId: row.userId, employeeId, label })
        }

        bOpts.sort((a, b) => a.label.localeCompare(b.label, locale === 'ar' ? 'ar' : 'en', { sensitivity: 'base' }))
        setBulkParticipants(bOpts)
      } catch (e) {
        console.error(e)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [locale])

  const existingEmployeeIds = useMemo(() => new Set(rows.map(r => r.employeeId)), [rows])

  const openEvaluation = (row: TrainingAttendance) => {
    setEvalRecord(row)
    setEvalOpen(true)
  }

  const formatDateTime = (isoString?: string | null) => {
    if (!isoString) return '—'

    try {
      const d = new Date(isoString)

      if (Number.isNaN(d.getTime())) return String(isoString)

      return d.toLocaleString(locale === 'ar' ? 'ar-EG' : undefined, {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    } catch {
      return String(isoString)
    }
  }

  const attendeeDisplayName = (row: TrainingAttendance) => {
    if (locale === 'ar') {
      return row.employeeNameAr?.trim() || row.employeeName?.trim() || row.employeeId
    }

    return row.employeeName?.trim() || row.employeeNameAr?.trim() || row.employeeId
  }

  const statusMetaForRow = (row: TrainingAttendance) => {
    const n = Number(row.status)

    const byNum =
      n === 0 ? attendanceStatusMeta.Present : n === 1 ? attendanceStatusMeta.Absent : n === 2 ? attendanceStatusMeta.Excused : null

    if (byNum) return byNum

    const key = String(row.status ?? '') as keyof typeof attendanceStatusMeta

    if (key in attendanceStatusMeta) return attendanceStatusMeta[key]

    return { label: String(row.status ?? '—'), color: 'default' as const, desc: '' }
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

      {onEmbeddedClose ? (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 2,
            pb: 2,
            mb: 1,
            borderBottom: '1px solid',
            borderColor: 'divider'
          }}
        >
          <PermissionGate permission={PERMISSIONS.TRAINING_ATTENDANCE.MANAGE}>
            <Button
              variant='outlined'
              startIcon={<i className='ri-group-line' />}
              onClick={() => setBulkOpen(true)}
              sx={{ whiteSpace: 'nowrap', flexShrink: 0, borderRadius: 0 }}
            >
              {t.bulkAddAttendance || (locale === 'ar' ? 'إضافة مجموعة' : 'Bulk add')}
            </Button>
          </PermissionGate>
          <PermissionGate permission={PERMISSIONS.TRAINING_ATTENDANCE.MANAGE}>
            <Button
              variant='contained'
              startIcon={<i className='ri-user-add-line' />}
              onClick={() => setFormOpen(true)}
              sx={{ whiteSpace: 'nowrap', flexShrink: 0, borderRadius: 0 }}
            >
              {t.addAttendance || (locale === 'ar' ? 'إضافة حضور' : 'Add attendance')}
            </Button>
          </PermissionGate>
        </Box>
      ) : (
        <Card variant='outlined' elevation={0} sx={{ borderRadius: 0 }}>
          <CardContent sx={{ pt: { xs: 3, sm: 4 }, pb: { xs: 3, sm: 4 } }}>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
              <PermissionGate permission={PERMISSIONS.TRAINING_ATTENDANCE.MANAGE}>
                <Button
                  variant='outlined'
                  startIcon={<i className='ri-group-line' />}
                  onClick={() => setBulkOpen(true)}
                  sx={{ whiteSpace: 'nowrap', borderRadius: 0 }}
                >
                  {t.bulkAddAttendance || (locale === 'ar' ? 'إضافة مجموعة' : 'Bulk add')}
                </Button>
              </PermissionGate>
              <PermissionGate permission={PERMISSIONS.TRAINING_ATTENDANCE.MANAGE}>
                <Button
                  variant='contained'
                  startIcon={<i className='ri-user-add-line' />}
                  onClick={() => setFormOpen(true)}
                  sx={{ whiteSpace: 'nowrap', borderRadius: 0 }}
                >
                  {t.addAttendance || (locale === 'ar' ? 'إضافة حضور' : 'Add attendance')}
                </Button>
              </PermissionGate>
            </Box>
          </CardContent>
        </Card>
      )}

      {rows.length === 0 ? (
        <Typography color='text.secondary'>{t.noAttendanceRows || (locale === 'ar' ? 'لا توجد سجلات حضور لهذه الدورة حتى الآن.' : 'No attendance records for this session yet.')}</Typography>
      ) : (
        <TableContainer sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 0, maxWidth: '100%' }}>
          <Table size='small' sx={{ minWidth: 960 }}>
            <TableHead sx={{ bgcolor: 'action.hover' }}>
              <TableRow>
                <TableCell>{t.attendee || 'Attendee'}</TableCell>
                <TableCell>{t.status || 'Status'}</TableCell>
                <TableCell sx={{ whiteSpace: 'nowrap' }}>{tAtt.checkIn || (locale === 'ar' ? 'وقت الحضور' : 'Check-in')}</TableCell>
                <TableCell sx={{ whiteSpace: 'nowrap' }}>{tAtt.checkOut || (locale === 'ar' ? 'وقت المغادرة' : 'Check-out')}</TableCell>
                <TableCell>{t.traineeRatingColumn || 'Trainee rating'}</TableCell>
                <TableCell>{locale === 'ar' ? 'الدرجات' : 'Scores'}</TableCell>
                <TableCell sx={{ minWidth: 140 }}>{tAtt.notesColumn || (locale === 'ar' ? 'ملاحظات' : 'Notes')}</TableCell>
                <TableCell align='right'>{shared.actions || 'Actions'}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map(row => {
                const statusData = statusMetaForRow(row)

                const chipLabel = [row.statusColor?.trim(), row.statusName?.trim() || statusData.label]
                  .filter(Boolean)
                  .join(' ')

                const ratingCode = traineeRatingFromApi(row.rating)

                const ratingLabel =
                  ratingCode && traineeRatingMeta[ratingCode] ? traineeRatingMeta[ratingCode].label : null

                const notesText =
                  locale === 'ar' ? (row.notesAr?.trim() || row.notes?.trim()) : (row.notes?.trim() || row.notesAr?.trim())

                const sig = row.signature?.trim()
                const sigIsImage = !!sig && sig.startsWith('data:image')

                return (
                  <TableRow key={row.id} hover>
                    <TableCell sx={{ fontWeight: 600, maxWidth: 280 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flexWrap: 'wrap' }}>
                        <Typography variant='body2' component='span'>
                          {attendeeDisplayName(row)}
                        </Typography>
                        {sigIsImage ? (
                          <Box
                            component='img'
                            src={sig}
                            alt=''
                            sx={{
                              height: 40,
                              width: 'auto',
                              maxWidth: 100,
                              objectFit: 'contain',
                              border: '1px solid',
                              borderColor: 'divider',
                              display: 'block'
                            }}
                            title={locale === 'ar' ? 'التوقيع' : 'Signature'}
                          />
                        ) : sig ? (
                          <Box
                            component='i'
                            className='ri-quill-pen-line'
                            sx={{ color: 'success.main', fontSize: 20 }}
                            title={locale === 'ar' ? 'تم التوقيع' : 'Signed'}
                          />
                        ) : null}
                      </Box>
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      <Chip
                        label={chipLabel || statusData.label}
                        color={statusData.color as 'default' | 'success' | 'error' | 'warning'}
                        size='small'
                        variant='tonal'
                        sx={{ borderRadius: 0, fontWeight: 600 }}
                      />
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap', color: 'text.secondary', fontSize: '0.8125rem' }}>
                      {formatDateTime(row.attendanceTime)}
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap', color: 'text.secondary', fontSize: '0.8125rem' }}>
                      {formatDateTime(row.departureTime)}
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
                        {row.ratingStars?.trim() ? (
                          <Typography variant='body2' component='span' sx={{ lineHeight: 1.2 }}>
                            {row.ratingStars.trim()}
                          </Typography>
                        ) : null}
                        {ratingLabel ? (
                          <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 600 }}>
                            {ratingLabel}
                          </Typography>
                        ) : !row.ratingStars?.trim() ? (
                          '—'
                        ) : null}
                      </Box>
                    </TableCell>
                    <TableCell>
                      {row.preTestScore != null || row.postTestScore != null ? (
                        <Typography variant='caption' sx={{ whiteSpace: 'nowrap', fontWeight: 600 }}>
                          {row.preTestScore ?? '—'} / {row.postTestScore ?? '—'}
                        </Typography>
                      ) : (
                        '—'
                      )}
                    </TableCell>
                    <TableCell sx={{ maxWidth: 220 }}>
                      {notesText ? (
                        <Typography
                          variant='body2'
                          color='text.secondary'
                          sx={{
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            wordBreak: 'break-word'
                          }}
                          title={notesText}
                        >
                          {notesText}
                        </Typography>
                      ) : (
                        '—'
                      )}
                    </TableCell>
                    <TableCell align='right'>
                      <PermissionGate permission={PERMISSIONS.TRAINING_ATTENDANCE.MANAGE}>
                        <IconButton
                          size='small'
                          color='primary'
                          onClick={() => openEvaluation(row)}
                          title={tAtt.evaluateAttendance || (locale === 'ar' ? 'تقييم' : 'Evaluate')}
                          sx={{ borderRadius: 0 }}
                        >
                          <i className='ri-edit-line' />
                        </IconButton>
                      </PermissionGate>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <AttendanceFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onRefresh={load}
        sessionId={sessionId}
        participants={formParticipants}
        existingEmployeeIds={existingEmployeeIds}
      />

      <AttendanceBulkAddDialog
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        onRefresh={load}
        sessionId={sessionId}
        participants={bulkParticipants}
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
