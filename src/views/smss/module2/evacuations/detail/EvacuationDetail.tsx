'use client'

import { useState, useCallback } from 'react'

import { useParams, useSearchParams } from 'next/navigation'

import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Tab,
  CircularProgress,
  Button,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControlLabel,
  Switch,
  Alert,
  Chip,
  Snackbar,
  Divider
} from '@mui/material'
import { TabContext, TabList, TabPanel } from '@mui/lab'
import { useTheme, alpha } from '@mui/material/styles'
import { Play, Square, X, Activity, CheckCircle2, XCircle } from 'lucide-react'

import { EvacuationDetailProvider } from './EvacuationDetailContext'
import EvacuationOverview from './EvacuationOverview'
import TeamMembersPanel from '../components/TeamMembersPanel'
import TeamAssignmentsView from '../components/TeamAssignmentsView'
import EditEvacuationForm from './EditEvacuationForm'

import FileUploader from '@/components/ssmsComponents/FileUploader'
import UserPicker from '@/components/ssmsComponents/UserPicker'

import {
  startEvacuationAction,
  endEvacuationAction,
  cancelEvacuationAction,
  uploadEvacuationAttachmentAction,
  createCorrectiveActionAction
} from '@/server/actions/evacuationActions'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

import type {
  EvacuationDetailDto,
  TeamAssignmentDto
} from '../types/evacuation-contracts'
import { useEvacuationTranslations } from '@/hooks/useEvacuationTranslations'
import { DetailPageHeader } from '@/components/detail'

import type { ThemeColor } from '@/@core/types'
import ExportButton from '@/components/shared/ExportButton'
import type { ListExportColumn } from '@/utils/listExcelColumns'

// --- Timeline -----------------------------------------------------------------

const EvacuationTimeline = ({
  evacuation,
  isAr,
  t
}: {
  evacuation: EvacuationDetailDto
  isAr: boolean
  t: ReturnType<typeof useEvacuationTranslations>
}) => {
  const theme = useTheme()
  const tl = t.detail.timeline

  type TimelineEvent = {
    key: string
    icon: React.ElementType
    color: 'success' | 'info' | 'warning' | 'error' | 'primary'
    title: string
    timestamp: string
    description: string
  }

  const events: TimelineEvent[] = []

  // 1. Created
  events.push({
    key: 'created',
    icon: Activity,
    color: 'primary',
    title: tl.created,
    timestamp: evacuation.createdAt,
    description: tl.createdDescription
      .replace('{number}', evacuation.evacuationNumber)
      .replace('{name}', evacuation.createdByName)
  })

  // 2. Started
  if (evacuation.startTime) {
    events.push({
      key: 'started',
      icon: Play,
      color: 'warning',
      title: tl.started,
      timestamp: evacuation.startTime,
      description: tl.startedDescription
    })
  }

  // 3. Ended / Completed
  if (evacuation.endTime && evacuation.status === 2) {
    events.push({
      key: 'ended',
      icon: CheckCircle2,
      color: 'success',
      title: tl.ended,
      timestamp: evacuation.endTime,
      description: evacuation.findings
        ? `${tl.findingsPrefix}${evacuation.findings}`
        : tl.endedDescription
    })
  }

  // 4. Cancelled
  if (evacuation.status === 3) {
    events.push({
      key: 'cancelled',
      icon: XCircle,
      color: 'error',
      title: tl.cancelled,
      timestamp: evacuation.updatedAt ?? evacuation.createdAt,
      description: tl.cancelledDescription
    })
  }

  return (
    <Box sx={{ pb: 2 }}>
      <Box sx={{ mb: 4, textAlign: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5, mb: 1 }}>
          <Activity size={22} style={{ color: theme.palette.warning.main }} />
          <Typography variant='h6' fontWeight={700} color='warning.dark'>
            {tl.title}
          </Typography>
        </Box>
        <Typography variant='body2' color='text.secondary'>
          {tl.subtitle}
        </Typography>
      </Box>

      {events.map((ev, idx) => {
        const Icon = ev.icon
        const accentMain = theme.palette[ev.color].main
        const isLast = idx === events.length - 1

        return (
          <Box key={ev.key} sx={{ position: 'relative', mb: isLast ? 0 : 4 }}>
            {!isLast && (
              <Box
                sx={{
                  position: 'absolute',
                  left: 27,
                  top: 56,
                  bottom: -32,
                  width: 2,
                  background: `linear-gradient(to bottom, ${accentMain}40, transparent)`,
                  zIndex: 0
                }}
              />
            )}

            <Box sx={{ display: 'flex', gap: 3, alignItems: 'flex-start', position: 'relative', zIndex: 1 }}>
              <Box
                sx={{
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 56,
                  height: 56,
                  borderRadius: '14px',
                  background: `linear-gradient(135deg, ${accentMain}18, ${accentMain}06)`,
                  border: `2px solid ${alpha(accentMain, 0.25)}`,
                  boxShadow: `0 4px 12px ${alpha(accentMain, 0.15)}`
                }}
              >
                <Icon size={22} style={{ color: accentMain }} />
              </Box>

              <Box
                sx={{
                  flex: 1,
                  p: 2.5,
                  borderRadius: '14px',
                  border: '1px solid',
                  borderColor: 'divider',
                  bgcolor: 'background.paper',
                  position: 'relative',
                  overflow: 'hidden',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '3px',
                    background: `linear-gradient(90deg, ${accentMain}, ${alpha(accentMain, 0.3)})`
                  }
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 0.75 }}>
                  <Typography variant='subtitle2' fontWeight={700} color={`${ev.color}.dark`}>
                    {ev.title}
                  </Typography>
                  <Typography
                    variant='caption'
                    color='text.disabled'
                    sx={{ whiteSpace: 'nowrap', ml: 2, flexShrink: 0 }}
                  >
                    {new Date(ev.timestamp).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </Typography>
                </Box>
                <Typography variant='body2' color='text.secondary'>
                  {ev.description}
                </Typography>
              </Box>
            </Box>
          </Box>
        )
      })}
    </Box>
  )
}

// --- Main component -----------------------------------------------------------

type Props = {
  initialEvacuation: EvacuationDetailDto
  ssrTeamAssignments?: TeamAssignmentDto[]
  ssrUsers?: { id: string; fullName: string; fullNameAr: string; userName: string }[]
  ssrSites?: { id: string; name: string; nameAr: string }[]
  ssrDepartments?: { id: string; name: string; nameAr?: string }[]
}

const EvacuationDetail = ({
  initialEvacuation,
  ssrTeamAssignments = [],
  ssrUsers = [],
  ssrSites = [],
  ssrDepartments = []
}: Props) => {
  const { lang } = useParams()
  const langValue = (Array.isArray(lang) ? lang[0] : lang) || 'en'
  const isAr = langValue === 'ar'
  const theme = useTheme()
  const t = useEvacuationTranslations()

  const evacuationStatusColorMap: Record<number, ThemeColor> = {
    0: 'warning',
    1: 'info',
    2: 'success',
    3: 'secondary'
  }

  const evacuationStatusLabelMap: Record<number, string> = {
    0: t?.status?.planned ?? 'Planned',
    1: t?.status?.inProgress ?? 'In Progress',
    2: t?.status?.completed ?? 'Completed',
    3: t?.status?.cancelled ?? 'Cancelled'
  }

  const [evacuation, setEvacuation] = useState<EvacuationDetailDto>(initialEvacuation)
  const searchParams = useSearchParams()
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') ?? 'overview')

  // Start dialog
  const [startDialogOpen, setStartDialogOpen] = useState(false)
  const [starting, setStarting] = useState(false)

  // End dialog
  const [endDialogOpen, setEndDialogOpen] = useState(false)
  const [endFindings, setEndFindings] = useState('')
  const [endHasInjuries, setEndHasInjuries] = useState(false)
  const [endInjuryDetails, setEndInjuryDetails] = useState('')
  const [endFiles, setEndFiles] = useState<File[]>([])
  const [endCorrectiveActionDesc, setEndCorrectiveActionDesc] = useState('')
  const [endCorrectiveActionUserId, setEndCorrectiveActionUserId] = useState('')
  const [ending, setEnding] = useState(false)
  const [endError, setEndError] = useState('')

  // Cancel dialog
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false)
  const [cancelReason, setCancelReason] = useState('')
  const [cancelling, setCancelling] = useState(false)
  const [cancelError, setCancelError] = useState('')

  // Edit dialog
  const [editDialogOpen, setEditDialogOpen] = useState(false)

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const showSnackbar = (message: string, severity: 'success' | 'error') =>
    setSnackbar({ open: true, message, severity })

  const refreshEvacuation = useCallback(async () => {
    try {
      const { default: axiosInstance } = await import('@/libs/axios')
      const { ENDPOINT_PATHS } = await import('@/configs/endpointPaths')
      const res = await axiosInstance.get(ENDPOINT_PATHS.evacuation.byId(evacuation.id))

      setEvacuation(res.data)
    } catch {
      // Silent background refresh
    }
  }, [evacuation.id])

  // -- Lifecycle handlers ----------------------------------------------------

  const handleStart = async () => {
    setStarting(true)

    try {
      const result = await startEvacuationAction(evacuation.id, new Date().toISOString())

      if (!result.success) {
        showSnackbar(result.error || t.lifecycle.start.failed, 'error')
        
return
      }

      setStartDialogOpen(false)
      showSnackbar(t.lifecycle.start.success, 'success')
      await refreshEvacuation()
    } catch {
      showSnackbar(t.lifecycle.start.failed, 'error')
    } finally {
      setStarting(false)
    }
  }

  const handleEnd = async () => {
    setEndError('')
    setEnding(true)

    try {
      const hasCA = endCorrectiveActionDesc.trim() && endCorrectiveActionUserId
      if (process.env.NODE_ENV === 'development') {
        console.log('[EvacuationDetail] handleEnd correctiveAction:', {
          description: endCorrectiveActionDesc,
          assignedToUserId: endCorrectiveActionUserId,
          hasCA
        })
      }
      const result = await endEvacuationAction(evacuation.id, {
        evacuationId: evacuation.id,
        endTime: new Date().toISOString(),
        findings: endFindings,
        hasInjuries: endHasInjuries,
        injuryDetails: endInjuryDetails
      })

      if (!result.success) {
        if (process.env.NODE_ENV === 'development') {
          console.error('[EvacuationDetail] handleEnd FAILED:', result.error)
        }
        setEndError(result.error || t.lifecycle.end.failed)
        
        return
      }

      if (process.env.NODE_ENV === 'development') {
        console.log('[EvacuationDetail] handleEnd SUCCESS, creating CA...')
      }

      await refreshEvacuation()

      // Upload files after end succeeds
      const fileUploads = endFiles.map(async file => {
        const fd = new FormData()

        fd.append('file', file)
        await uploadEvacuationAttachmentAction(evacuation.id, fd)
      })

      // Create corrective action if filled (separate call, backend now fixed)
      let caError: string | null = null

      const correctiveActionPromise = hasCA
        ? createCorrectiveActionAction(evacuation.id, {
            description: endCorrectiveActionDesc,
            assignedToUserId: endCorrectiveActionUserId
          }).then(res => {
            if (process.env.NODE_ENV === 'development') {
              if (res.success) {
                console.log('[EvacuationDetail] CA creation SUCCESS:', res.data)
              } else {
                console.error('[EvacuationDetail] CA creation FAILED:', res.error)
              }
            }
            if (!res.success) caError = res.error ?? 'Unknown error'
          })
        : Promise.resolve()

      await Promise.all([...fileUploads, correctiveActionPromise])

      setEndDialogOpen(false)

      if (hasCA && caError) {
        showSnackbar((t.lifecycle.end.caCreationFailed || 'Failed to create corrective action') + ': ' + caError, 'error')
      } else {
        showSnackbar(t.lifecycle.end.success, 'success')
      }

      await refreshEvacuation()
    } catch {
      setEndError(t.lifecycle.end.failed)
    } finally {
      setEnding(false)
    }
  }


  const handleCancel = async () => {
    setCancelError('')

    if (!cancelReason.trim()) {
      setCancelError(t.detail.validation.cancelReasonRequired)
      
return
    }

    setCancelling(true)

    try {
      const result = await cancelEvacuationAction(evacuation.id, cancelReason)

      if (!result.success) {
        setCancelError(result.error || t.lifecycle.cancel.failed)
        
return
      }

      setCancelDialogOpen(false)
      showSnackbar(t.lifecycle.cancel.success, 'success')
      await refreshEvacuation()
    } catch {
      setCancelError(t.lifecycle.cancel.failed)
    } finally {
      setCancelling(false)
    }
  }

  const isPlanned = evacuation.status === 0
  const isInProgress = evacuation.status === 1

  const completedMembers = evacuation.teamMembers?.filter(m => m.proceduresCompleted).length ?? 0
  const totalMembers = evacuation.teamMembers?.length ?? 0

  const fetchEvacuationExport = async () => {
    const detail: any = evacuation
    const rows: any[] = []

    if (detail) {
      rows.push({
        _section: 'Overview',
        evacuationNumber: detail.evacuationNumber,
        typeName: detail.typeName,
        location: detail.location || detail.locationAr,
        triggeredBy: detail.triggeredBy,
        triggeredAt: detail.triggeredAt,
        statusName: detail.statusName
      })
    }

    ;((detail as any)?.teamMembers ?? []).forEach((m: any) => {
      rows.push({
        _section: 'Team Members',
        memberName: m.memberName ?? m.name,
        role: m.role,
        assignedArea: m.assignedArea,
        completionStatus: m.completionStatus ?? m.status
      })
    })

    ;((detail as any)?.timeline ?? []).forEach((t: any) => {
      rows.push({
        _section: 'Timeline',
        eventType: t.eventType,
        eventDate: t.eventDate,
        userName: t.userName,
        notes: t.notes
      })
    })

    return rows
  }

  const evacuationExportDetailColumns: ListExportColumn<any>[] = [
    { key: '_section', label: 'Section', width: 16 },
    { key: 'evacuationNumber', label: 'Evacuation #', width: 18 },
    { key: 'typeName', label: 'Type', width: 18 },
    { key: 'location', label: 'Location', width: 20 },
    { key: 'triggeredBy', label: 'Triggered By', width: 20 },
    { key: 'triggeredAt', label: 'Triggered At', width: 18, format: 'date' as const },
    { key: 'statusName', label: 'Status', width: 14 },
    { key: 'memberName', label: 'Member', width: 20 },
    { key: 'role', label: 'Role', width: 18 },
    { key: 'assignedArea', label: 'Area', width: 20 },
    { key: 'completionStatus', label: 'Status', width: 14 },
    { key: 'eventType', label: 'Event', width: 18 },
    { key: 'eventDate', label: 'Date', width: 18, format: 'date' as const },
    { key: 'userName', label: 'User', width: 20 },
    { key: 'notes', label: 'Notes', width: 25 }
  ]

  return (
    <EvacuationDetailProvider evacuation={evacuation} refreshEvacuation={refreshEvacuation}>
      <Grid container spacing={3}>
        {/* Header */}
        <Grid size={{ xs: 12 }}>
          <DetailPageHeader
            title={evacuation.evacuationNumber}
            status={{ label: evacuationStatusLabelMap[evacuation.status] ?? evacuation.statusName ?? '', color: evacuationStatusColorMap[evacuation.status] ?? 'primary' }}
            subtitle={evacuation.type === 0 ? t.type.drill : t.type.actual}
            icon={<i className='ri-run-line' style={{ fontSize: 24, color: 'white' }} />}
            actions={
              <Stack direction='row' spacing={2} alignItems='center' flexWrap='wrap'>
                <ExportButton
                  fetcher={fetchEvacuationExport}
                  columns={evacuationExportDetailColumns}
                  filename={`Evacuation_${evacuation.evacuationNumber || evacuation.id}`}
                  sheetName="Evacuation"
                  title="Evacuation Detail Report"
                  langValue={langValue}
                />
                {isPlanned && (
                  <PermissionGate permission={PERMISSIONS.EVACUATION.EDIT}>
                    <Button
                      variant='outlined'
                      color='warning'
                      startIcon={<i className='ri-edit-line' style={{ fontSize: 16 }} />}
                      onClick={() => setEditDialogOpen(true)}
                      sx={{ borderRadius: '10px', fontWeight: 600 }}
                    >
                      {t.detail.actions.edit}
                    </Button>
                  </PermissionGate>
                )}
                {isPlanned && (
                  <PermissionGate permission={PERMISSIONS.EVACUATION.START}>
                    <Button
                      variant='contained'
                      color='success'
                      startIcon={<Play size={16} />}
                      onClick={() => setStartDialogOpen(true)}
                      sx={{ borderRadius: '10px', fontWeight: 600 }}
                    >
                      {t.lifecycle.start.button}
                    </Button>
                  </PermissionGate>
                )}
                {isInProgress && (
                  <PermissionGate permission={PERMISSIONS.EVACUATION.END}>
                    <Button
                      variant='contained'
                      color='primary'
                      startIcon={<Square size={16} />}
                      onClick={() => {
                        setEndFindings('')
                        setEndHasInjuries(false)
                        setEndInjuryDetails('')
                        setEndFiles([])
                        setEndCorrectiveActionDesc('')
                        setEndCorrectiveActionUserId('')
                        setEndError('')
                        setEndDialogOpen(true)
                      }}
                      sx={{ borderRadius: '10px', fontWeight: 600 }}
                    >
                      {t.lifecycle.end.button}
                    </Button>
                  </PermissionGate>
                )}
                {(isPlanned || isInProgress) && (
                  <PermissionGate permission={PERMISSIONS.EVACUATION.CANCEL}>
                    <Button
                      variant='outlined'
                      color='error'
                      startIcon={<X size={16} />}
                      onClick={() => {
                        setCancelReason('')
                        setCancelError('')
                        setCancelDialogOpen(true)
                      }}
                      sx={{ borderRadius: '10px', fontWeight: 600 }}
                    >
                      {t.lifecycle.cancel.button}
                    </Button>
                  </PermissionGate>
                )}
              </Stack>
            }
          />
        </Grid>

        {/* Tabs */}
        <Grid size={{ xs: 12 }}>
          <Card sx={{ border: '1px solid', borderColor: 'divider' }}>
            <CardContent>
              <TabContext value={activeTab}>
                <TabList onChange={(_, v) => setActiveTab(v)} variant='scrollable' scrollButtons='auto'>
                  <Tab
                    icon={<i className='ri-file-info-line' />}
                    iconPosition='start'
                    label={t.detail.tabs.overview}
                    value='overview'
                  />
                  <Tab
                    icon={<i className='ri-team-line' />}
                    iconPosition='start'
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {t.detail.tabs.teamMembers}
                        {totalMembers > 0 && (
                          <Chip
                            size='small'
                            label={`${completedMembers}/${totalMembers}`}
                            sx={{
                              height: 18,
                              fontSize: '0.7rem',
                              fontWeight: 700,
                              bgcolor:
                                completedMembers === totalMembers && totalMembers > 0
                                  ? 'success.lighter'
                                  : 'action.hover',
                              color:
                                completedMembers === totalMembers && totalMembers > 0
                                  ? 'success.dark'
                                  : 'text.secondary',
                              '& .MuiChip-label': { px: 0.75 }
                            }}
                          />
                        )}
                      </Box>
                    }
                    value='teamMembers'
                  />
                  <Tab
                    icon={<i className='ri-history-line' />}
                    iconPosition='start'
                    label={t.detail.tabs.timeline}
                    value='timeline'
                  />
                </TabList>

                <TabPanel value='overview' sx={{ px: 0 }}>
                  <EvacuationOverview />
                </TabPanel>

                <TabPanel value='teamMembers' sx={{ px: 0 }}>
                  {evacuation.isEmergency ? (
                    <TeamAssignmentsView assignments={ssrTeamAssignments ?? []} isAr={isAr} />
                  ) : (
                    <TeamMembersPanel
                      teamMembers={evacuation.teamMembers ?? []}
                      evacuationId={evacuation.id}
                      evacuationStatus={evacuation.status}
                      onSuccess={refreshEvacuation}
                    />
                  )}
                </TabPanel>

                <TabPanel value='timeline' sx={{ px: 0 }}>
                  <EvacuationTimeline evacuation={evacuation} isAr={isAr} t={t} />
                </TabPanel>
              </TabContext>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Edit Dialog */}
      <EditEvacuationForm
        open={editDialogOpen}
        setOpen={setEditDialogOpen}
        evacuation={evacuation}
        ssrTeamAssignments={ssrTeamAssignments}
        ssrUsers={ssrUsers}
        ssrSites={ssrSites}
        ssrDepartments={ssrDepartments}
        onSuccess={async () => {
          showSnackbar(t.list.snackbar.updateSuccess, 'success')
          await refreshEvacuation()
        }}
      />

      {/* Start Dialog */}
      <Dialog open={startDialogOpen} onClose={() => !starting && setStartDialogOpen(false)} fullWidth maxWidth='sm'>
        <DialogTitle sx={{ fontWeight: 700, bgcolor: alpha(theme.palette.success.main, 0.05) }}>
          {t.lifecycle.start.dialogTitle}
        </DialogTitle>
        <DialogContent dividers sx={{ py: 3 }}>
          <Typography variant='body2' color='text.secondary' sx={{ textAlign: 'center' }}>
            {t.lifecycle.start.dialogSubtitle}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button onClick={() => setStartDialogOpen(false)} disabled={starting} color='inherit'>
            {t.form.actions.cancel}
          </Button>
          <PermissionGate permission={PERMISSIONS.EVACUATION.START}>
            <Button
              onClick={handleStart}
              variant='contained'
              color='success'
              disabled={starting}
              startIcon={starting ? <CircularProgress size={16} color='inherit' /> : <Play size={16} />}
            >
              {starting ? t.lifecycle.start.starting : t.lifecycle.start.confirm}
            </Button>
          </PermissionGate>
        </DialogActions>
      </Dialog>

      {/* End Dialog */}
      <Dialog open={endDialogOpen} onClose={() => !ending && setEndDialogOpen(false)} fullWidth maxWidth='md'>
        <DialogTitle sx={{ fontWeight: 700, bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
          {t.lifecycle.end.dialogTitle}
        </DialogTitle>
        <DialogContent dividers sx={{ py: 3 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {endError && (
              <Alert severity='error' sx={{ borderRadius: '10px' }}>
                {endError}
              </Alert>
            )}
            <TextField
              fullWidth
              multiline
              rows={3}
              label={t.lifecycle.end.findings}
              value={endFindings}
              onChange={e => setEndFindings(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
            />
            <FormControlLabel
              control={
                <Switch checked={endHasInjuries} onChange={e => setEndHasInjuries(e.target.checked)} color='error' />
              }
              label={t.lifecycle.end.hasInjuries}
            />
            {endHasInjuries && (
              <TextField
                fullWidth
                multiline
                rows={2}
                label={t.lifecycle.end.injuryDetails}
                value={endInjuryDetails}
                onChange={e => setEndInjuryDetails(e.target.value)}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
              />
            )}

            <Divider />
            <Typography variant='subtitle2' fontWeight={700} color='text.secondary'>
              {t.lifecycle.end.uploadAttachments}
            </Typography>
            <FileUploader
              value={endFiles}
              onChange={files => setEndFiles(files ?? [])}
              acceptType='all'
              multiple
              showPreviews
            />

            <Divider />
            <Typography variant='subtitle2' fontWeight={700} color='text.secondary'>
              {t.lifecycle.end.correctiveAction}
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={2}
              label={t.lifecycle.end.correctiveActionPlaceholder}
              value={endCorrectiveActionDesc}
              onChange={e => setEndCorrectiveActionDesc(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
            />
            <Typography variant='caption' color='text.secondary' fontWeight={600}>
              {t.lifecycle.end.assignTo}
            </Typography>
            <UserPicker
              label={t.lifecycle.end.assignTo}
              value={endCorrectiveActionUserId}
              onChange={(_name, _jobTitle, userId) => setEndCorrectiveActionUserId(userId ?? _name)}
              locale={langValue}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button onClick={() => setEndDialogOpen(false)} disabled={ending} color='inherit'>
            {t.form.actions.cancel}
          </Button>
          <PermissionGate permission={PERMISSIONS.EVACUATION.END}>
            <Button
              onClick={handleEnd}
              variant='contained'
              color='primary'
              disabled={ending}
              startIcon={ending ? <CircularProgress size={16} color='inherit' /> : <Square size={16} />}
            >
              {ending ? t.lifecycle.end.ending : t.lifecycle.end.confirm}
            </Button>
          </PermissionGate>
        </DialogActions>
      </Dialog>

      {/* Cancel Dialog */}
      <Dialog open={cancelDialogOpen} onClose={() => !cancelling && setCancelDialogOpen(false)} fullWidth maxWidth='sm'>
        <DialogTitle sx={{ fontWeight: 700, bgcolor: alpha(theme.palette.error.main, 0.05) }}>
          {t.lifecycle.cancel.dialogTitle}
        </DialogTitle>
        <DialogContent dividers sx={{ py: 3 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {cancelError && (
              <Alert severity='error' sx={{ borderRadius: '10px' }}>
                {cancelError}
              </Alert>
            )}
            <TextField
              fullWidth
              multiline
              rows={3}
              label={t.lifecycle.cancel.reason}
              value={cancelReason}
              onChange={e => setCancelReason(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button onClick={() => setCancelDialogOpen(false)} disabled={cancelling} color='inherit'>
            {t.form.actions.cancel}
          </Button>
          <PermissionGate permission={PERMISSIONS.EVACUATION.CANCEL}>
            <Button
              onClick={handleCancel}
              variant='contained'
              color='error'
              disabled={cancelling}
              startIcon={cancelling ? <CircularProgress size={16} color='inherit' /> : <X size={16} />}
            >
              {cancelling ? t.lifecycle.cancel.cancelling : t.lifecycle.cancel.confirm}
            </Button>
          </PermissionGate>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar(s => ({ ...s, open: false }))}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </EvacuationDetailProvider>
  )
}

export default EvacuationDetail