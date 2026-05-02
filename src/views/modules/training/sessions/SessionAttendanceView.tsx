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
  TextField,
  MenuItem,
  CircularProgress,
  Autocomplete,
  Card,
  CardContent,
  Chip
} from '@mui/material'
import { toast } from 'react-hot-toast'

import Link from '@/components/Link'
import { useDictionary } from '@/contexts/DictionaryContext'
import { bulkAddAttendancesToSession, getAttendancesBySession, updateAttendance } from '@/services/training/attendance'
import { getEmployeesAll } from '@/services/employeesService'
import {
  TRAINEE_RATING_CODES,
  buildTraineeRatingMeta,
  type TraineeRatingCode,
  type TrainingAttendance
} from '@/types/training'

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
    { label: string; desc: string }
  > = useMemo(
    () => ({
      Present: {
        label: tAtt.present || 'Present',
        desc: tAtt.presentDesc || 'The employee attended the session'
      },
      Absent: {
        label: tAtt.absent || 'Absent',
        desc: tAtt.absentDesc || 'The employee was absent from the session'
      },
      Excused: {
        label: tAtt.excused || 'Excused',
        desc: tAtt.excusedDesc || 'The employee is excused from the absence'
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
  const [savingId, setSavingId] = useState<string | null>(null)
  const [draft, setDraft] = useState<Record<string, string>>({})
  const [ratingDraft, setRatingDraft] = useState<Record<string, string>>({})
  const [employees, setEmployees] = useState<EmployeeOption[]>([])
  const [selectedEmployees, setSelectedEmployees] = useState<EmployeeOption[]>([])
  const [bulkLoading, setBulkLoading] = useState(false)

  const load = useCallback(async () => {
    if (!sessionId) return

    try {
      setLoading(true)
      const data = await getAttendancesBySession(sessionId)
      setRows(data)
      const next: Record<string, string> = {}
      const nextRating: Record<string, string> = {}
      data.forEach(r => {
        next[r.id] = String(r.status ?? 'Present')
        const raw = r.rating
        nextRating[r.id] = raw != null && String(raw).trim() !== '' ? String(raw) : ''
      })
      setDraft(next)
      setRatingDraft(nextRating)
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

  const addOptions = useMemo(
    () => employees.filter(e => !existingEmployeeIds.has(e.id)),
    [employees, existingEmployeeIds]
  )

  const handleBulkAdd = async () => {
    if (selectedEmployees.length === 0) return
    try {
      setBulkLoading(true)
      await bulkAddAttendancesToSession(
        sessionId,
        selectedEmployees.map(s => s.id)
      )
      toast.success(shared.messages?.success || 'Added')
      setSelectedEmployees([])
      await load()
    } catch (error) {
      console.error(error)
      toast.error(shared.messages?.error || 'Failed to add')
    } finally {
      setBulkLoading(false)
    }
  }

  const saveRow = async (row: TrainingAttendance) => {
    const status = draft[row.id]
    if (!status) return

    try {
      setSavingId(row.id)
      const rating = ratingDraft[row.id]?.trim()
      await updateAttendance({
        id: row.id,
        status,
        ...(rating ? { rating } : {})
      })
      toast.success(shared.messages?.success || 'Saved')
      await load()
    } catch (error) {
      console.error(error)
      toast.error(shared.messages?.error || 'Failed to save')
    } finally {
      setSavingId(null)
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
        <CardContent sx={{ p: onEmbeddedClose ? 0 : undefined, '&:last-child': { pb: onEmbeddedClose ? 0 : undefined } }}>
          <Typography variant='subtitle2' fontWeight={700} sx={{ mb: 1 }}>
            {t.addParticipants || 'Add employees to session'}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mb: 2 }}>
            {t.addParticipantsHelper ||
              'Select employees to register for this session, then add them in bulk.'}
          </Typography>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'row',
              flexWrap: onEmbeddedClose ? 'nowrap' : 'wrap',
              alignItems: 'center',
              gap: 2,
              width: '100%'
            }}
          >
            <Autocomplete
              multiple
              options={addOptions}
              value={selectedEmployees}
              onChange={(_, v) => setSelectedEmployees(v)}
              getOptionLabel={o => o.label}
              getOptionKey={o => o.id}
              isOptionEqualToValue={(a, b) => a.id === b.id}
              sx={{
                ...(onEmbeddedClose
                  ? { flex: '1 1 0%', minWidth: 0, maxWidth: '100%' }
                  : { flex: 1, minWidth: 260 }),
                ...(onEmbeddedClose
                  ? { '& .MuiOutlinedInput-root': { borderRadius: '6px' } }
                  : {})
              }}
              renderInput={paramsIn => (
                <TextField {...paramsIn} label={t.attendee || 'Employees'} placeholder={shared.Search || 'Search'} />
              )}
              renderTags={(tagValue, getTagProps) =>
                tagValue.map((option, index) => {
                  const { key: _muiKey, ...tagProps } = getTagProps({ index })
                  return (
                    <Chip key={`${option.id}-${index}`} label={option.label} size='small' {...tagProps} />
                  )
                })
              }
            />
            <Button
              variant='contained'
              disabled={bulkLoading || selectedEmployees.length === 0}
              onClick={handleBulkAdd}
              sx={{ flexShrink: 0, whiteSpace: 'nowrap', alignSelf: 'center' }}
            >
              {bulkLoading ? <CircularProgress size={22} color='inherit' /> : (t.addParticipantsButton || 'Add selected')}
            </Button>
          </Box>
        </CardContent>
      </Card>

      {rows.length === 0 ? (
        <Typography color='text.secondary'>{t.noAttendanceRows || 'No attendance records for this session yet.'}</Typography>
      ) : (
        <Table size='small' sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1, overflow: 'hidden' }}>
          <TableHead sx={{ bgcolor: 'action.hover' }}>
            <TableRow>
              <TableCell>{t.attendee || 'Attendee'}</TableCell>
              <TableCell>{t.status || 'Status'}</TableCell>
              <TableCell sx={{ minWidth: 200 }}>{t.traineeRatingColumn || 'Trainee rating'}</TableCell>
              <TableCell align='right'>{shared.actions || 'Actions'}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map(row => (
              <TableRow key={row.id}>
                <TableCell>{row.employeeName || row.employeeId}</TableCell>
                <TableCell sx={{ minWidth: 160 }}>
                  <TextField
                    select
                    size='small'
                    fullWidth
                    value={draft[row.id] ?? String(row.status ?? 'Present')}
                    onChange={e => setDraft(prev => ({ ...prev, [row.id]: e.target.value }))}
                    slotProps={{
                      select: {
                        renderValue: (value: unknown) =>
                          attendanceStatusMeta[value as keyof typeof attendanceStatusMeta]?.label ??
                          String(value ?? '')
                      }
                    }}
                  >
                    {ATTENDANCE_STATUS_CODES.map(code => (
                      <MenuItem key={code} value={code} title={attendanceStatusMeta[code].desc}>
                        <Box sx={{ py: 0.25 }}>
                          <Typography variant='body2' component='span' display='block' fontWeight={600}>
                            {attendanceStatusMeta[code].label}
                          </Typography>
                          <Typography variant='caption' color='text.secondary' display='block' sx={{ whiteSpace: 'normal' }}>
                            {attendanceStatusMeta[code].desc}
                          </Typography>
                        </Box>
                      </MenuItem>
                    ))}
                  </TextField>
                </TableCell>
                <TableCell sx={{ minWidth: 200 }}>
                  <TextField
                    select
                    size='small'
                    fullWidth
                    value={ratingDraft[row.id] ?? ''}
                    onChange={e =>
                      setRatingDraft(prev => ({
                        ...prev,
                        [row.id]: e.target.value
                      }))
                    }
                    slotProps={{
                      select: {
                        displayEmpty: true,
                        renderValue: (value: unknown) => {
                          const v = String(value ?? '')
                          if (!v) return t.traineeRatingNotSet || 'Not rated'
                          return traineeRatingMeta[v as TraineeRatingCode]?.label ?? v
                        }
                      }
                    }}
                  >
                    <MenuItem value=''>
                      <em>{t.traineeRatingNotSet || 'Not rated'}</em>
                    </MenuItem>
                    {TRAINEE_RATING_CODES.map(code => (
                      <MenuItem key={code} value={code} title={traineeRatingMeta[code].desc}>
                        <Box sx={{ py: 0.25 }}>
                          <Typography variant='body2' component='span' display='block' fontWeight={600}>
                            {traineeRatingMeta[code].label}
                          </Typography>
                          <Typography
                            variant='caption'
                            color='text.secondary'
                            display='block'
                            sx={{ whiteSpace: 'normal' }}
                          >
                            {traineeRatingMeta[code].desc}
                          </Typography>
                        </Box>
                      </MenuItem>
                    ))}
                  </TextField>
                </TableCell>
                <TableCell align='right'>
                  <Button size='small' variant='contained' disabled={savingId === row.id} onClick={() => saveRow(row)}>
                    {savingId === row.id ? <CircularProgress size={18} /> : (shared.save || 'Save')}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Box>
  )
}

export default SessionAttendanceView
