'use client'

import { useState, useEffect, useCallback, type ReactNode } from 'react'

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
  Divider,
  IconButton
} from '@mui/material'
import { alpha } from '@mui/material/styles'
import { toast } from 'react-hot-toast'

import Link from '@/components/Link'
import ExportButton from '@/components/shared/ExportButton'
import { useDictionary } from '@/contexts/DictionaryContext'
import DeleteConfirmDialog from '@/components/dialogs/DeleteConfirmDialog'
import { getSessionById, startSession, endSession, deleteSession } from '@/services/training/sessions'
import { getSessionTrainerDisplayName, type TrainingSession } from '@/types/training'
import SessionFormDrawer from './SessionFormDrawer'
import SessionAttendanceView from './SessionAttendanceView'
import SessionEvaluationView from './SessionEvaluationView'
import SessionAttachmentsView from './SessionAttachmentsView'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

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

type SessionDetailItemProps = {
  iconClass: string
  label: string
  value: ReactNode
  href?: string
}

const SessionDetailItem = ({ iconClass, label, value, href }: SessionDetailItemProps) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'flex-start',
      gap: 1.5,
      minWidth: 0
    }}
  >
    <Box
      sx={{
        width: 40,
        height: 40,
        borderRadius: 0,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: theme => alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.2 : 0.12),
        color: 'primary.main'
      }}
    >
      <i className={iconClass} style={{ fontSize: 20 }} />
    </Box>
    <Box sx={{ minWidth: 0, flex: 1 }}>
      <Typography variant='caption' color='text.secondary' fontWeight={700} display='block' sx={{ mb: 0.25 }}>
        {label}
      </Typography>
      {href ? (
        <Typography
          component='a'
          href={href}
          target='_blank'
          rel='noreferrer'
          fontWeight={600}
          sx={{ wordBreak: 'break-all', color: 'primary.main', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
        >
          {value}
        </Typography>
      ) : (
        <Typography fontWeight={600} sx={{ wordBreak: 'break-word' }}>
          {value}
        </Typography>
      )}
    </Box>
  </Box>
)

type SessionSectionTitleProps = {
  iconClass: string
  children: ReactNode
}

/** Page section heading: icon + larger title (attendance, evaluation, …). */
const SessionSectionTitle = ({ iconClass, children }: SessionSectionTitleProps) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1, flexWrap: 'wrap' }}>
    <Box
      sx={{
        width: 48,
        height: 48,
        borderRadius: 0,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: theme => alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.22 : 0.12),
        color: 'primary.main'
      }}
    >
      <i className={iconClass} style={{ fontSize: 26 }} aria-hidden />
    </Box>
    <Typography
      component='h2'
      fontWeight={800}
      sx={{
        fontSize: { xs: '1.4rem', sm: '1.65rem', md: '1.85rem' },
        letterSpacing: '-0.02em',
        lineHeight: 1.25
      }}
    >
      {children}
    </Typography>
  </Box>
)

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
  const programTitleRaw = locale === 'ar' ? session.programNameAr : session.programName
  const programTitle = programTitleRaw?.trim() || session.sessionNumber || '—'
  const trainerName = getSessionTrainerDisplayName(session, locale)
  const location = locale === 'ar' ? session.locationAr : session.location
  const plannedN = session.plannedParticipants ?? session.capacity ?? 0
  const actualN = session.actualParticipants ?? session.attendeesCount ?? 0

  const formatDateTime = (value: string | undefined): string => {
    if (!value) return '—'

    const d = new Date(value)

    if (Number.isNaN(d.getTime())) return value

    const dateLabel = d.toLocaleDateString(locale === 'ar' ? 'ar-EG' : undefined, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    })

    const timeLabel = d.toLocaleTimeString(locale === 'ar' ? 'ar-EG' : undefined, {
      hour: '2-digit',
      minute: '2-digit'
    })

    return `${dateLabel} • ${timeLabel}`
  }

  const startDateTimeStr = formatDateTime(session.startTime || session.startDate)
  const endDateTimeStr = formatDateTime(session.endTime || session.endDate)

  const sessionExportColumns = [
    { key: '_section', label: 'Section', width: 15 },
    { key: 'sessionNumber', label: 'Session #', width: 18 },
    { key: 'programName', label: 'Program', width: 22 },
    { key: 'trainerName', label: 'Trainer', width: 20 },
    { key: 'locationName', label: 'Location', width: 20 },
    { key: 'startTime', label: 'Start', width: 18, format: 'date' as const },
    { key: 'endTime', label: 'End', width: 18, format: 'date' as const },
    { key: 'statusName', label: 'Status', width: 15 }
  ]

  const fetchSessionExport = async () => {
    if (!session) return []
    return [{ _section: 'Overview', ...session }]
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 3, flexWrap: 'wrap' }}>
        <IconButton
          component={Link}
          href={`/${locale}/training/sessions`}
          aria-label={t.backToList || 'Back to sessions'}
          sx={{ bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider' }}
        >
          <i className='ri-arrow-left-line' />
        </IconButton>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 0,
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: theme => alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.22 : 0.12),
                color: 'primary.main'
              }}
            >
              <i className='ri-presentation-line' style={{ fontSize: 24 }} aria-hidden />
            </Box>
            <Typography
              variant='subtitle1'
              color='text.secondary'
              fontWeight={800}
              letterSpacing={locale === 'ar' ? 0 : 1}
              sx={{ fontSize: { xs: '1rem', sm: '1.1rem' } }}
              component='p'
              m={0}
            >
              {t.sessionDetails || (locale === 'ar' ? 'تفاصيل الدورة' : 'Session details')}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', mt: 1.25 }}>
            <Typography
              variant='h3'
              fontWeight={800}
              sx={{
                fontSize: { xs: '1.5rem', sm: '1.85rem', md: '2.1rem' },
                letterSpacing: '-0.03em',
                lineHeight: 1.2
              }}
              component='h1'
            >
              {programTitle}
            </Typography>
            <Chip label={`${st.icon} ${st.label}`} color={st.color} variant='tonal' sx={{ fontWeight: 700 }} />
          </Box>
        </Box>
      </Box>

      <Card variant='outlined' sx={{ borderRadius: 0, borderColor: 'divider' }}>
        <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
              <SessionDetailItem
                iconClass='ri-user-line'
                label={t.trainer || 'Trainer'}
                value={trainerName || '—'}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
              <SessionDetailItem
                iconClass='ri-group-line'
                label={t.participants || 'Participants'}
                value={`${actualN} / ${plannedN}`}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
              <SessionDetailItem iconClass='ri-map-pin-line' label={t.location || 'Location'} value={location || '—'} />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <SessionDetailItem
                iconClass='ri-calendar-event-line'
                label={t.startDateTimeLabel || (locale === 'ar' ? 'تاريخ ووقت البدء' : 'Start date & time')}
                value={startDateTimeStr}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <SessionDetailItem
                iconClass='ri-calendar-check-line'
                label={t.endDateTimeLabel || (locale === 'ar' ? 'تاريخ ووقت الانتهاء' : 'End date & time')}
                value={endDateTimeStr}
              />
            </Grid>

            {session.onlineLink ? (
              <Grid size={{ xs: 12 }}>
                <Divider sx={{ borderColor: 'divider', opacity: 0.8, mb: 0.5 }} />
                <SessionDetailItem
                  iconClass='ri-links-line'
                  label={t.onlineLink || 'Online link'}
                  value={session.onlineLink}
                  href={session.onlineLink}
                />
              </Grid>
            ) : null}
          </Grid>
        </CardContent>
      </Card>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'flex-end' }}>
        <ExportButton
          fetcher={fetchSessionExport}
          columns={sessionExportColumns}
          filename={`training-session-${session.sessionNumber}-details`}
          sheetName='Session Details'
          title={`Training Session ${session.sessionNumber} - Details`}
          langValue={locale as string}
          iconOnly
          buttonLabel='Excel'
        />
        {planned && (
          <PermissionGate permission={PERMISSIONS.TRAINING_SESSIONS.START}>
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
          </PermissionGate>
        )}
        {inProgress && (
          <PermissionGate permission={PERMISSIONS.TRAINING_SESSIONS.END}>
            <Button
              variant='contained'
              color='error'
              disabled={!!actionLoading}
              onClick={handleEnd}
              startIcon={
                actionLoading === 'end' ? <CircularProgress size={18} color='inherit' /> : <i className='ri-stop-line' />
              }
            >
              {t.endSession || 'End session'}
            </Button>
          </PermissionGate>
        )}
        <PermissionGate permission={PERMISSIONS.TRAINING_SESSIONS.EDIT}>
          <Button variant='outlined' startIcon={<i className='ri-edit-line' />} onClick={() => setDrawerOpen(true)}>
            {t.edit || 'Edit'}
          </Button>
        </PermissionGate>
        <PermissionGate permission={PERMISSIONS.TRAINING_SESSIONS.DELETE}>
          <Button variant='outlined' color='error' startIcon={<i className='ri-delete-bin-line' />} onClick={() => setDeleteOpen(true)}>
            {shared.delete || 'Delete'}
          </Button>
        </PermissionGate>
      </Box>

      <Divider />

      <Box sx={{ mb: 0.5 }}>
        <SessionSectionTitle iconClass='ri-layout-grid-line'>
          {t.relatedActions || 'Session workspace'}
        </SessionSectionTitle>
      </Box>
      <Typography variant='body2' color='text.secondary' sx={{ mb: 1 }}>
        {t.workspaceSubtitle ||
          'Attendance, evaluation, and attachments for this session are in the sections below.'}
      </Typography>

      <Card variant='outlined' id='session-attendance-section' sx={{ borderRadius: 0, borderColor: 'divider' }}>
        <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
          <SessionSectionTitle iconClass='ri-user-follow-line'>
            {t.attendance || (locale === 'ar' ? 'الحضور' : 'Attendance')}
          </SessionSectionTitle>
          <Typography variant='body2' color='text.secondary' sx={{ mb: 0 }}>
            {t.attendanceDesc || (locale === 'ar' ? 'سجل حضور الدورة وتقييم المتدربين.' : 'Record attendance and trainee ratings.')}
          </Typography>
          <SessionAttendanceView sessionId={session.id} onEmbeddedClose={() => {}} />
        </CardContent>
      </Card>

      <Card variant='outlined' id='session-evaluation-section' sx={{ borderRadius: 0, borderColor: 'divider' }}>
        <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
          <SessionSectionTitle iconClass='ri-star-smile-line'>
            {t.openEvaluation || t.evaluation || (locale === 'ar' ? 'التقييمات' : 'Evaluations')}
          </SessionSectionTitle>
          <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
            {t.evaluationDesc || (locale === 'ar' ? 'تقديم ومراجعة التقييمات' : 'Submit and review session evaluations')}
          </Typography>
          <SessionEvaluationView sessionId={session.id} onEmbeddedClose={() => {}} />
        </CardContent>
      </Card>

      <Card variant='outlined' id='session-attachments-section' sx={{ borderRadius: 0, borderColor: 'divider' }}>
        <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
          <SessionSectionTitle iconClass='ri-attachment-2'>
            {t.attachments || (locale === 'ar' ? 'المرفقات' : 'Attachments')}
          </SessionSectionTitle>
          <Typography variant='body2' color='text.secondary' sx={{ mb: 0 }}>
            {t.attachmentsDesc || (locale === 'ar' ? 'رفع وتنزيل ملفات الدورة.' : 'Upload and download session files.')}
          </Typography>
          <SessionAttachmentsView sessionId={session.id} onEmbeddedClose={() => {}} />
        </CardContent>
      </Card>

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
