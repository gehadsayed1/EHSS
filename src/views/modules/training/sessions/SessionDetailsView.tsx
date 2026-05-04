'use client'

import { useState, useEffect, useCallback, useMemo, type ReactNode } from 'react'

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
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent
} from '@mui/material'
import { alpha } from '@mui/material/styles'
import { toast } from 'react-hot-toast'

import Link from '@/components/Link'
import { useDictionary } from '@/contexts/DictionaryContext'
import DeleteConfirmDialog from '@/components/dialogs/DeleteConfirmDialog'
import { getSessionById, startSession, endSession, deleteSession } from '@/services/training/sessions'
import { formatSessionTimeLabel, getSessionTrainerDisplayName, type TrainingSession } from '@/types/training'
import SessionFormDrawer from './SessionFormDrawer'
import SessionAttendanceView from './SessionAttendanceView'
import SessionEvaluationView from './SessionEvaluationView'
import SessionAttachmentsView from './SessionAttachmentsView'

type WorkspacePanel = 'attendance' | 'evaluation' | 'attachments'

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
  const [workspacePanel, setWorkspacePanel] = useState<WorkspacePanel | null>(null)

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

  const workspaceCards = useMemo(
    () => [
      {
        panel: 'attendance' as const,
        title: t.attendance || (locale === 'ar' ? 'الحضور' : 'Attendance'),
        desc: t.attendanceDesc || (locale === 'ar' ? 'سجل حضور الدورة' : 'Manage session attendance'),
        icon: 'ri-user-add-line'
      },
      {
        panel: 'evaluation' as const,
        title: t.evaluation || (locale === 'ar' ? 'التقييمات' : 'Evaluations'),
        desc: t.evaluationDesc || (locale === 'ar' ? 'تقديم ومراجعة التقييمات' : 'Submit and review session evaluations'),
        icon: 'ri-star-line'
      },
      {
        panel: 'attachments' as const,
        title: t.attachments || (locale === 'ar' ? 'المرفقات' : 'Attachments'),
        desc: t.attachmentsDesc || (locale === 'ar' ? 'تحميل وتنزيل ملفات الدورة' : 'Upload and download session files'),
        icon: 'ri-attachment-line'
      }
    ],
    [
      locale,
      t.attendance,
      t.attendanceDesc,
      t.attachments,
      t.attachmentsDesc,
      t.evaluation,
      t.evaluationDesc
    ]
  )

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
  const startDateStr = session.startDate ? new Date(session.startDate).toLocaleDateString(locale === 'ar' ? 'ar-EG' : undefined) : '—'
  const endDateStr = session.endDate ? new Date(session.endDate).toLocaleDateString(locale === 'ar' ? 'ar-EG' : undefined) : '—'
  const startTimeStr = formatSessionTimeLabel(session.startTime, locale)
  const endTimeStr = formatSessionTimeLabel(session.endTime, locale)



  const workspaceDialogTitle =
    workspacePanel === 'attendance'
      ? (t.openAttendance || 'Attendance')
      : workspacePanel === 'evaluation'
        ? (t.openEvaluation || 'Evaluation')
        : workspacePanel === 'attachments'
          ? (t.attachments || 'Attachments')
          : ''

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
          <Typography variant='subtitle1' color='text.secondary' fontWeight={700} letterSpacing={1} display='block'>
            {t.sessionDetails || (locale === 'ar' ? 'تفاصيل الدورة' : 'Session details')}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', mt: 0.5 }}>
            <Typography variant='h4' fontWeight={700} sx={{ letterSpacing: '-0.5px' }}>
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
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <SessionDetailItem
                  iconClass='ri-calendar-event-line'
                  label={t.startDate || 'Start date'}
                  value={startDateStr}
                />
                <SessionDetailItem
                  iconClass='ri-calendar-check-line'
                  label={t.endDate || 'End date'}
                  value={endDateStr}
                />
              </Box>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <Box
                sx={{
                  height: '100%',
                  p: 2.25,
                  borderRadius: 0,
                  border: '1px solid',
                  borderColor: 'divider',
                  bgcolor: theme => alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.1 : 0.06),
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2.25
                }}
              >
                <SessionDetailItem
                  iconClass='ri-time-line'
                  label={t.startTime || 'Start time'}
                  value={startTimeStr}
                />
                <SessionDetailItem iconClass='ri-timer-line' label={t.endTime || 'End time'} value={endTimeStr} />
              </Box>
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
            color='error'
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

      <Divider />

      <Typography variant='h6' fontWeight={700}>
        {t.relatedActions || 'Session workspace'}
      </Typography>
      <Typography variant='body2' color='text.secondary' sx={{ mt: -2 }}>
        {t.workspaceSubtitle || 'Manage attendance, evaluations, and attachments for this session.'}
      </Typography>
      <Grid container spacing={1.5}>
        {workspaceCards.map(card => (
          <Grid size={{ xs: 12, sm: 4 }} key={card.panel}>
            <Button
              type='button'
              variant='outlined'
              color='primary'
              fullWidth
              onClick={() => setWorkspacePanel(card.panel)}
              sx={theme => ({
                py: 1.5,
                px: 2,
                minHeight: 76,
                textTransform: 'none',
                justifyContent: 'flex-start',
                textAlign: 'start',
                borderRadius: 2,
                borderWidth: 1.5,
                bgcolor: 'background.paper',
                boxShadow:
                  theme.palette.mode === 'dark'
                    ? `0 1px 0 ${alpha(theme.palette.common.white, 0.06)} inset, 0 2px 14px ${alpha(theme.palette.common.black, 0.45)}`
                    : theme.shadows[3],
                transition: 'box-shadow 0.2s ease, border-color 0.2s ease, background-color 0.2s ease, transform 0.12s ease',
                '&:hover': {
                  borderWidth: 1.5,
                  bgcolor: alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.12 : 0.06),
                  boxShadow:
                    theme.palette.mode === 'dark'
                      ? `0 1px 0 ${alpha(theme.palette.common.white, 0.08)} inset, 0 4px 20px ${alpha(theme.palette.common.black, 0.55)}`
                      : theme.shadows[8]
                },
                '&:active': {
                  transform: 'scale(0.985)'
                },
                '&:focus-visible': {
                  outline: `2px solid ${theme.palette.primary.main}`,
                  outlineOffset: 2
                }
              })}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, width: '100%', minWidth: 0 }}>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    bgcolor: 'primary.lighterOpacity',
                    color: 'primary.main',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: theme => `0 1px 4px ${alpha(theme.palette.primary.main, 0.35)}`
                  }}
                >
                  <i className={card.icon} style={{ fontSize: 20 }} />
                </Box>
                <Box sx={{ textAlign: 'start', minWidth: 0, flex: 1 }}>
                  <Typography variant='subtitle2' fontWeight={700} component='span' display='block' noWrap>
                    {card.title}
                  </Typography>
                  <Typography variant='caption' color='text.secondary' sx={{ mt: 0.25, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {card.desc}
                  </Typography>
                </Box>
              </Box>
            </Button>
          </Grid>
        ))}
      </Grid>

      <Dialog
        open={!!workspacePanel}
        onClose={() => setWorkspacePanel(null)}
        maxWidth='md'
        fullWidth
        scroll='paper'
        PaperProps={{ sx: { maxHeight: 'min(900px, 92vh)' } }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
            py: 3,
            pr: 2,
            borderBottom: '1px solid',
            borderColor: 'divider'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 0 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 0,
                bgcolor: 'primary.lighterOpacity',
                color: 'primary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <i
                className={
                  workspacePanel === 'attendance'
                    ? 'ri-user-follow-line'
                    : workspacePanel === 'evaluation'
                      ? 'ri-star-line'
                      : 'ri-attachment-2'
                }
                style={{ fontSize: 20 }}
              />
            </Box>
            <Typography variant='h6' fontWeight={700} noWrap>
              {workspaceDialogTitle}
            </Typography>
          </Box>
          <IconButton aria-label={shared.Close || 'Close'} onClick={() => setWorkspacePanel(null)} size='small'>
            <i className='ri-close-line' />
          </IconButton>
        </DialogTitle>
        <DialogContent
          sx={{
            p: { xs: 2, sm: 3 },

            // globals.css uses --mui-shape-borderRadius: 50px (pill). Flatten shapes inside this dialog only.
            '& .MuiCard-root': { borderRadius: 0 },
            '& .MuiOutlinedInput-root': { borderRadius: '6px !important' },
            '& .MuiFilledInput-root': { borderRadius: '6px !important' },
            '& .MuiButton-root': { borderRadius: '6px' },
            '& .MuiChip-root': { borderRadius: '4px' },
            '& .MuiIconButton-root': { borderRadius: '6px' }
          }}
        >
          {workspacePanel === 'attendance' ? (
            <SessionAttendanceView sessionId={session.id} onEmbeddedClose={() => setWorkspacePanel(null)} />
          ) : null}
          {workspacePanel === 'evaluation' ? (
            <SessionEvaluationView sessionId={session.id} onEmbeddedClose={() => setWorkspacePanel(null)} />
          ) : null}
          {workspacePanel === 'attachments' ? (
            <SessionAttachmentsView sessionId={session.id} onEmbeddedClose={() => setWorkspacePanel(null)} />
          ) : null}
        </DialogContent>
      </Dialog>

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
