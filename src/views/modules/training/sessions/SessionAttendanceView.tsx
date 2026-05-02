'use client'

import { useCallback, useEffect, useState } from 'react'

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
  CircularProgress
} from '@mui/material'
import { toast } from 'react-hot-toast'

import Link from '@/components/Link'
import { useDictionary } from '@/contexts/DictionaryContext'
import { getAttendancesBySession, updateAttendance } from '@/services/training/attendance'
import type { TrainingAttendance } from '@/types/training'

const STATUS_OPTIONS = ['Present', 'Absent', 'Excused']

const SessionAttendanceView = () => {
  const params = useParams()
  const locale = params.lang as string
  const sessionId = params.id as string
  const dictionary = useDictionary()
  const t = (dictionary as any)?.training?.sessions || {}
  const shared = (dictionary as any)?.shared || {}

  const [rows, setRows] = useState<TrainingAttendance[]>([])
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [draft, setDraft] = useState<Record<string, string>>({})

  const load = useCallback(async () => {
    if (!sessionId) return

    try {
      setLoading(true)
      const data = await getAttendancesBySession(sessionId)
      setRows(data)
      const next: Record<string, string> = {}
      data.forEach(r => {
        next[r.id] = String(r.status ?? 'Present')
      })
      setDraft(next)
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

  const saveRow = async (row: TrainingAttendance) => {
    const status = draft[row.id]
    if (!status) return

    try {
      setSavingId(row.id)
      await updateAttendance({
        id: row.id,
        status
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
      <Button
        component={Link}
        href={`/${locale}/training/sessions/${sessionId}`}
        variant='text'
        startIcon={<i className='ri-arrow-left-line' />}
        sx={{ alignSelf: 'flex-start', fontWeight: 600 }}
      >
        {t.backToSession || 'Back to session'}
      </Button>
      <Typography variant='h5' fontWeight={800}>
        {t.openAttendance || 'Attendance'}
      </Typography>
      {rows.length === 0 ? (
        <Typography color='text.secondary'>{t.noAttendanceRows || 'No attendance records for this session yet.'}</Typography>
      ) : (
        <Table size='small'>
          <TableHead>
            <TableRow>
              <TableCell>{t.attendee || 'Attendee'}</TableCell>
              <TableCell>{t.status || 'Status'}</TableCell>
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
                  >
                    {STATUS_OPTIONS.map(opt => (
                      <MenuItem key={opt} value={opt}>
                        {opt}
                      </MenuItem>
                    ))}
                  </TextField>
                </TableCell>
                <TableCell align='right'>
                  <Button
                    size='small'
                    variant='contained'
                    disabled={savingId === row.id}
                    onClick={() => saveRow(row)}
                  >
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
