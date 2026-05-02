'use client'

import { useState, useEffect, useCallback } from 'react'

import { useParams, useRouter } from 'next/navigation'

import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  Divider
} from '@mui/material'
import { toast } from 'react-hot-toast'

import Link from '@/components/Link'
import { useDictionary } from '@/contexts/DictionaryContext'
import DeleteConfirmDialog from '@/components/dialogs/DeleteConfirmDialog'
import { getSessionById, startSession, endSession, deleteSession } from '@/services/training/sessions'
import { getSessionTrainerDisplayName, type TrainingSession } from '@/types/training'
import SessionFormDrawer from './SessionFormDrawer'

const getStatusDisplay = (status: string | number, locale: string) => {
  const s = String(status).toLowerCase()

  if (s === '0' || s === 'planned') return { label: locale === 'ar' ? 'مخطط' : 'Planned', color: 'warning' as const, icon: '🟡' }
  if (s === '1' || s === 'in_progress' || s === 'inprogress' || s === 'in progress')
    return { label: locale === 'ar' ? 'قيد التنفيذ' : 'In Progress', color: 'info' as const, icon: '🔵' }
  if (s === '2' || s === 'completed') return { label: locale === 'ar' ? 'مكتمل' : 'Completed', color: 'success' as const, icon: '✅' }
  if (s === '3' || s === 'cancelled') return { label: locale === 'ar' ? 'ملغي' : 'Cancelled', color: 'default' as const, icon: '⚫' }

  return { label: String(status), color: 'default' as const, icon: '' }
}

const isPlannedStatus = (status: string | number) => {
  const s = String(status).toLowerCase()
  return s === '0' || s === 'planned'
}

const isInProgressStatus = (status: string | number) => {
  const s = String(status).toLowerCase()
  return s === '1' || s === 'in_progress' || s === 'inprogress' || s === 'in progress'
}

const SessionDetailsView = () => {
  const params = useParams()
  const locale = params.lang as string
  const id = params.id as string
  const router = useRouter()
  const dictionary = useDictionary()
  const t = (dictionary as any)?.training?.sessions || {}
  const shared = (dictionary as any)?.shared || {}

  const [session, setSession] = useState<TrainingSession | null>(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<'start' | 'end' | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    if (!id) return

    try {
      setLoading(true)
      const data = await getSessionById(id)
      setSession(data)
    } catch (error) {
      console.error(error)
      toast.error(t.loadFailed || 'Failed to load session')
      setSession(null)
    } finally {
      setLoading(false)
    }
  }, [id, t.loadFailed])

  useEffect(() => {
    load()
  }, [load])

  const handleStart = async () => {
    if (!session) return

    try {
      setActionLoading('start')
      await startSession(session.id)
      toast.success(t.sessionStarted || 'Session started')
      await load()
    } catch (error) {
      console.error(error)
      toast.error(shared.messages?.error || 'Failed to start session')
    } finally {
      setActionLoading(null)
    }
  }

  const handleEnd = async () => {
    if (!session) return

    try {
      setActionLoading('end')
      await endSession(session.id)
      toast.success(t.sessionEnded || 'Session ended')
      await load()
    } catch (error) {
      console.error(error)
      toast.error(shared.messages?.error || 'Failed to end session')
    } finally {
      setActionLoading(null)
    }
  }

  const handleConfirmDelete = async () => {
    if (!session) return

    try {
      setDeleting(true)
      await deleteSession(session.id)
      toast.success(shared.deleteSuccess || 'Deleted')
      setDeleteOpen(false)
      router.push(`/${locale}/training/sessions`)
    } catch (error) {
      console.error(error)
      toast.error(shared.deleteFailed || 'Failed to delete')
    } finally {
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 280 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (!session) {
    return (
      <Box sx={{ py: 8, textAlign: 'center' }}>
        <Typography color='error' fontWeight={600}>
          {t.notFound || 'Session not found'}
        </Typography>
        <Button component={Link} href={`/${locale}/training/sessions`} sx={{ mt: 2 }}>
          {t.backToList || 'Back to sessions'}
        </Button>
      </Box>
    )
  }

  const st = getStatusDisplay(session.status, locale)
  const planned = isPlannedStatus(session.status)
  const inProgress = isInProgressStatus(session.status)
  const programTitle = locale === 'ar' ? session.programNameAr : session.programName
  const trainerName = getSessionTrainerDisplayName(session, locale)
  const location = locale === 'ar' ? session.locationAr : session.location
  const plannedN = session.plannedParticipants ?? session.capacity ?? 0
  const actualN = session.actualParticipants ?? session.attendeesCount ?? 0

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
        <Button
          component={Link}
          href={`/${locale}/training/sessions`}
          variant='text'
          startIcon={<i className='ri-arrow-left-line' />}
          sx={{ fontWeight: 600 }}
        >
          {t.backToList || 'Back to sessions'}
        </Button>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {planned && (
            <Button
              variant='contained'
              color='primary'
              disabled={!!actionLoading}
              onClick={handleStart}
              startIcon={
                actionLoading === 'start' ? <CircularProgress size={18} color='inherit' /> : <i className='ri-play-line' />
              }
            >
              {t.startSession || 'Start session'}
            </Button>
          )}
          {inProgress && (
            <Button
              variant='contained'
              color='secondary'
              disabled={!!actionLoading}
              onClick={handleEnd}
              startIcon={
                actionLoading === 'end' ? <CircularProgress size={18} color='inherit' /> : <i className='ri-stop-line' />
              }
            >
              {t.endSession || 'End session'}
            </Button>
          )}
          <Button variant='outlined' startIcon={<i className='ri-edit-line' />} onClick={() => setDrawerOpen(true)}>
            {t.edit || 'Edit'}
          </Button>
          <Button variant='outlined' color='error' startIcon={<i className='ri-delete-bin-line' />} onClick={() => setDeleteOpen(true)}>
            {shared.delete || 'Delete'}
          </Button>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, flexWrap: 'wrap' }}>
        <Typography variant='h4' fontWeight={800}>
          {session.sessionNumber ? `${session.sessionNumber} — ` : ''}
          {programTitle}
        </Typography>
        <Chip label={`${st.icon} ${st.label}`} color={st.color} variant='tonal' sx={{ fontWeight: 700 }} />
      </Box>

      <Card variant='outlined'>
        <CardContent>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography variant='caption' color='text.secondary' fontWeight={700}>
                {t.trainer || 'Trainer'}
              </Typography>
              <Typography fontWeight={600}>{trainerName || '—'}</Typography>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography variant='caption' color='text.secondary' fontWeight={700}>
                {t.participants || 'Participants'}
              </Typography>
              <Typography fontWeight={600}>
                {actualN} / {plannedN}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography variant='caption' color='text.secondary' fontWeight={700}>
                {t.startDate || 'Start date'}
              </Typography>
              <Typography fontWeight={600}>{session.startDate ? new Date(session.startDate).toLocaleString() : '—'}</Typography>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography variant='caption' color='text.secondary' fontWeight={700}>
                {t.endDate || 'End date'}
              </Typography>
              <Typography fontWeight={600}>{session.endDate ? new Date(session.endDate).toLocaleString() : '—'}</Typography>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Typography variant='caption' color='text.secondary' fontWeight={700}>
                {t.location || 'Location'}
              </Typography>
              <Typography fontWeight={600}>{location || '—'}</Typography>
            </Grid>
            {session.onlineLink && (
              <Grid size={{ xs: 12 }}>
                <Typography variant='caption' color='text.secondary' fontWeight={700}>
                  {t.onlineLink || 'Online link'}
                </Typography>
                <Typography component='a' href={session.onlineLink} target='_blank' rel='noreferrer' fontWeight={600}>
                  {session.onlineLink}
                </Typography>
              </Grid>
            )}
          </Grid>
        </CardContent>
      </Card>

      <Divider />

      <Typography variant='h6' fontWeight={700}>
        {t.relatedActions || 'Session workspace'}
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
        <Button
          component={Link}
          href={`/${locale}/training/sessions/${id}/attendance`}
          variant='outlined'
          startIcon={<i className='ri-user-follow-line' />}
        >
          {t.openAttendance || 'Attendance'}
        </Button>
        <Button
          component={Link}
          href={`/${locale}/training/sessions/${id}/evaluate`}
          variant='outlined'
          startIcon={<i className='ri-star-line' />}
        >
          {t.openEvaluation || 'Evaluation'}
        </Button>
        <Button
          component={Link}
          href={`/${locale}/training/sessions/${id}/attachments`}
          variant='outlined'
          startIcon={<i className='ri-attachment-2' />}
        >
          {t.attachments || 'Attachments'}
        </Button>
      </Box>

      <SessionFormDrawer
        open={drawerOpen}
        editingSessionId={session.id}
        onClose={() => setDrawerOpen(false)}
        onRefresh={load}
      />

      <DeleteConfirmDialog
        open={deleteOpen}
        itemName={programTitle}
        deleting={deleting}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
      />
    </Box>
  )
}

export default SessionDetailsView
