'use client'

import { useState, useCallback, useEffect } from 'react'

import { useParams, useRouter, useSearchParams } from 'next/navigation'

import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Tab,
  CircularProgress,
  Button,
  IconButton,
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
  Tooltip,
  Divider
} from '@mui/material'
import { TabContext, TabList, TabPanel } from '@mui/lab'
import { useTheme, alpha } from '@mui/material/styles'
import { ArrowLeft, ArrowRight, Play, Square, X, Activity, CheckCircle2, XCircle, Paperclip, Trash2, ExternalLink, Eye } from 'lucide-react'

import { EvacuationDetailProvider } from './EvacuationDetailContext'
import EvacuationOverview from './EvacuationOverview'
import TeamMembersPanel from '../components/TeamMembersPanel'
import EvacuationStatusBadge from '../components/EvacuationStatusBadge'
import EditEvacuationForm from './EditEvacuationForm'

import FileUploader from '@/components/ssmsComponents/FileUploader'
import UserPicker from '@/components/ssmsComponents/UserPicker'

import {
  startEvacuationAction,
  endEvacuationAction,
  cancelEvacuationAction,
  uploadEvacuationAttachmentAction,
  deleteEvacuationAttachmentAction,
  createCorrectiveActionAction,
  completeCorrectiveActionAction
} from '@/server/actions/evacuationActions'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import {
  isImageFile,
  getFileIcon,
  formatFileSize,
  resolveFileUrl
} from '@/services/attachmentService'
import type {
  EvacuationDetailDto,
  EvacuationAttachmentDto,
  EvacuationCorrectiveActionDto,
  TeamAssignmentDto
} from '../types/evacuation-contracts'
import { useEvacuationTranslations } from '@/hooks/useEvacuationTranslations'

// ─── Timeline ─────────────────────────────────────────────────────────────────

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

// ─── Main component ───────────────────────────────────────────────────────────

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
  const router = useRouter()
  const theme = useTheme()
  const t = useEvacuationTranslations()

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

  // Attachments (loaded after end, available for re-upload/delete)
  const [attachments, setAttachments] = useState<EvacuationAttachmentDto[]>([])
  const [loadingAttachments, setLoadingAttachments] = useState(false)
  const [previewAttachment, setPreviewAttachment] = useState<EvacuationAttachmentDto | null>(null)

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

  // ── Lifecycle handlers ────────────────────────────────────────────────────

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

  const loadAttachments = useCallback(async () => {
    if (evacuation.status !== 2) return
    setLoadingAttachments(true)
    try {
      const { default: axiosInstance } = await import('@/libs/axios')
      const { ENDPOINT_PATHS } = await import('@/configs/endpointPaths')
      const res = await axiosInstance.get(ENDPOINT_PATHS.evacuation.attachments.list(evacuation.id))
      const data = Array.isArray(res.data) ? res.data : res.data?.items ?? []
      setAttachments(data)
    } catch {
      // silent
    } finally {
      setLoadingAttachments(false)
    }
  }, [evacuation.id, evacuation.status])

  useEffect(() => {
    loadAttachments()
  }, [loadAttachments])

  const handleEnd = async () => {
    setEndError('')
    setEnding(true)

    try {
      const result = await endEvacuationAction(evacuation.id, {
        evacuationId: evacuation.id,
        endTime: new Date().toISOString(),
        findings: endFindings,
        hasInjuries: endHasInjuries,
        injuryDetails: endInjuryDetails
      })

      if (!result.success) {
        setEndError(result.error || t.lifecycle.end.failed)
        
return
      }

      await refreshEvacuation()

      // Upload files after end succeeds
      const fileUploads = endFiles.map(async file => {
        const fd = new FormData()
        fd.append('file', file)
        await uploadEvacuationAttachmentAction(evacuation.id, fd)
      })

      // Create corrective action if filled
      const correctiveActionPromise =
        endCorrectiveActionDesc.trim() && endCorrectiveActionUserId
          ? createCorrectiveActionAction(evacuation.id, {
              description: endCorrectiveActionDesc,
              assignedToUserId: endCorrectiveActionUserId
            })
          : Promise.resolve(null)

      await Promise.all([...fileUploads, correctiveActionPromise])

      setEndDialogOpen(false)
      showSnackbar(t.lifecycle.end.success, 'success')
      await refreshEvacuation()
      await loadAttachments()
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
  const isCompleted = evacuation.status === 2
  const isCancelled = evacuation.status === 3

  const completedMembers = evacuation.teamMembers?.filter(m => m.proceduresCompleted).length ?? 0
  const totalMembers = evacuation.teamMembers?.length ?? 0

  return (
    <EvacuationDetailProvider evacuation={evacuation} refreshEvacuation={refreshEvacuation}>
      <Grid container spacing={3}>
        {/* Header */}
        <Grid size={{ xs: 12 }}>
          <Card sx={{ border: '1px solid', borderColor: 'divider' }}>
            <CardContent>
              <Stack direction='row' justifyContent='space-between' alignItems='center' spacing={2} flexWrap='wrap'>
                <Stack direction='row' alignItems='center' spacing={2}>
                  <IconButton
                    onClick={() => router.back()}
                    sx={{ bgcolor: 'action.hover', '&:hover': { bgcolor: 'action.selected' } }}
                  >
                    {isAr ? <ArrowRight size={20} /> : <ArrowLeft size={20} />}
                  </IconButton>
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: '50%',
                      bgcolor: 'warning.main',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <i className='ri-run-line' style={{ fontSize: 24, color: 'white' }} />
                  </Box>
                  <Box>
                    <Typography variant='h5' fontWeight={700}>
                      {evacuation.evacuationNumber}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                      <Chip
                        size='small'
                        label={evacuation.type === 0 ? t.type.drill : t.type.actual}
                        sx={{
                          height: 20,
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          ...(evacuation.type === 0
                            ? { color: 'info.dark', bgcolor: 'info.lighter' }
                            : { color: 'error.dark', bgcolor: 'error.lighter' })
                        }}
                      />
                      <EvacuationStatusBadge
                        status={evacuation.status}
                        statusName={evacuation.statusName}
                        size='small'
                      />
                    </Box>
                  </Box>
                </Stack>

                {/* Lifecycle action buttons */}
                <Stack direction='row' spacing={1} flexWrap='wrap'>
                  {/* Edit — only when Planned */}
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
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Attachments section (only when Completed) */}
        {isCompleted && (
          <Grid size={{ xs: 12 }}>
            <Card sx={{ border: '1px solid', borderColor: 'divider' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Paperclip size={18} style={{ color: theme.palette.text.secondary }} />
                    <Typography variant='h6' fontWeight={700}>
                      {t.lifecycle.end.uploadAttachments}
                    </Typography>
                    {attachments.length > 0 && (
                      <Chip
                        size='small'
                        label={attachments.length}
                        sx={{ height: 20, fontSize: '0.65rem', fontWeight: 700 }}
                      />
                    )}
                  </Box>
                  <PermissionGate permission={PERMISSIONS.EVACUATION.EDIT}>
                    <FileUploader
                      value={null}
                      onChange={async (files) => {
                        if (!files || files.length === 0) return
                        const fd = new FormData()
                        fd.append('file', files[files.length - 1])
                        const res = await uploadEvacuationAttachmentAction(evacuation.id, fd)
                        if (res.success) {
                          showSnackbar('Attachment uploaded', 'success')
                          await loadAttachments()
                        }
                      }}
                      acceptType='all'
                      multiple={false}
                      showPreviews={false}
                      label='+'
                    />
                  </PermissionGate>
                </Box>
                {loadingAttachments ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                    <CircularProgress size={24} />
                  </Box>
                ) : attachments.length === 0 ? (
                  <Typography variant='body2' color='text.secondary' sx={{ textAlign: 'center', py: 3 }}>
                    {t.lifecycle.end.noAttachments}
                  </Typography>
                ) : (
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr', lg: '1fr 1fr 1fr 1fr' },
                      gap: 1.5
                    }}
                  >
                    {attachments.map((att) => {
                      const isImage = isImageFile(att.fileName, att.fileType ?? undefined)
                      const icon = getFileIcon(att.fileName, att.fileType ?? undefined)
                      const url = resolveFileUrl(att.fileUrl)

                      return (
                        <Box
                          key={att.id}
                          sx={{
                            borderRadius: '10px',
                            border: '1px solid',
                            borderColor: 'divider',
                            overflow: 'hidden',
                            position: 'relative',
                            bgcolor: 'background.paper',
                            transition: 'box-shadow 0.2s',
                            '&:hover': {
                              boxShadow: 2,
                              '& .attach-overlay': { opacity: 1 }
                            }
                          }}
                        >
                          {/* Thumbnail */}
                          {isImage ? (
                            <Box
                              component='img'
                              src={url}
                              alt={att.fileName}
                              sx={{
                                width: '100%',
                                height: 120,
                                objectFit: 'cover',
                                display: 'block',
                                bgcolor: 'action.hover'
                              }}
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none'
                              }}
                            />
                          ) : (
                            <Box
                              sx={{
                                height: 90,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                bgcolor: 'action.hover',
                                borderBottom: '1px solid',
                                borderColor: 'divider'
                              }}
                            >
                              <i className={icon} style={{ fontSize: 36, opacity: 0.4 }} />
                            </Box>
                          )}

                          {/* Info */}
                          <Box sx={{ px: 1.5, py: 1 }}>
                            <Tooltip title={att.fileName}>
                              <Typography
                                variant='caption'
                                fontWeight={600}
                                noWrap
                                sx={{ display: 'block', maxWidth: '100%' }}
                              >
                                {att.fileName}
                              </Typography>
                            </Tooltip>
                            <Typography variant='caption' color='text.secondary'>
                              {att.fileSize ? formatFileSize(att.fileSize) : ''}
                              {att.uploadedByName ? ` · ${att.uploadedByName}` : ''}
                            </Typography>
                          </Box>

                          {/* Overlay actions */}
                          <Box
                            className='attach-overlay'
                            sx={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              right: 0,
                              bottom: 0,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: 1,
                              bgcolor: 'rgba(0,0,0,0.4)',
                              opacity: 0,
                              transition: 'opacity 0.2s'
                            }}
                          >
                            <Tooltip title='Preview'>
                              <IconButton
                                size='small'
                                sx={{ bgcolor: 'common.white', '&:hover': { bgcolor: 'grey.200' } }}
                                onClick={() => setPreviewAttachment(att)}
                              >
                                <Eye size={16} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title='Open'>
                              <IconButton
                                size='small'
                                sx={{ bgcolor: 'common.white', '&:hover': { bgcolor: 'grey.200' } }}
                                component='a'
                                href={url}
                                target='_blank'
                                rel='noopener noreferrer'
                              >
                                <ExternalLink size={16} />
                              </IconButton>
                            </Tooltip>
                            <PermissionGate permission={PERMISSIONS.EVACUATION.EDIT}>
                              <Tooltip title={t.common.delete}>
                                <IconButton
                                  size='small'
                                  sx={{ bgcolor: 'error.main', color: 'common.white', '&:hover': { bgcolor: 'error.dark' } }}
                                  onClick={async () => {
                                    await deleteEvacuationAttachmentAction(evacuation.id, att.id)
                                    showSnackbar('Attachment deleted', 'success')
                                    await loadAttachments()
                                  }}
                                >
                                  <Trash2 size={16} />
                                </IconButton>
                              </Tooltip>
                            </PermissionGate>
                          </Box>
                        </Box>
                      )
                    })}
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        )}

        {/* Preview Modal */}
        <Dialog
          open={!!previewAttachment}
          onClose={() => setPreviewAttachment(null)}
          fullWidth
          maxWidth='md'
        >
          {previewAttachment && (
            <>
              <DialogTitle sx={{ fontWeight: 700 }}>
                {previewAttachment.fileName}
              </DialogTitle>
              <DialogContent>
                {previewAttachment.description && (
                  <Typography variant='body2' color='text.secondary' sx={{ mb: 2 }}>
                    {previewAttachment.description}
                  </Typography>
                )}
                {isImageFile(previewAttachment.fileName, previewAttachment.fileType ?? undefined) ? (
                  <Box
                    sx={{
                      width: '100%',
                      minHeight: 300,
                      bgcolor: 'action.hover',
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                      backgroundImage:
                        'linear-gradient(45deg, #e0e0e0 25%, transparent 25%), linear-gradient(-45deg, #e0e0e0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e0e0e0 75%), linear-gradient(-45deg, transparent 75%, #e0e0e0 75%)',
                      backgroundSize: '20px 20px',
                      backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px'
                    }}
                  >
                    <Box
                      component='img'
                      src={resolveFileUrl(previewAttachment.fileUrl)}
                      alt={previewAttachment.fileName}
                      sx={{ maxWidth: '100%', maxHeight: 450, objectFit: 'contain' }}
                    />
                  </Box>
                ) : (
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 2,
                      py: 6
                    }}
                  >
                    <i
                      className={getFileIcon(previewAttachment.fileName, previewAttachment.fileType ?? undefined)}
                      style={{ fontSize: 64, opacity: 0.3 }}
                    />
                    <Typography variant='body2' color='text.secondary'>
                      {previewAttachment.fileName}
                    </Typography>
                  </Box>
                )}
                <Box sx={{ display: 'flex', gap: 2, mt: 2, flexWrap: 'wrap' }}>
                  {previewAttachment.fileSize && (
                    <Chip
                      size='small'
                      icon={<i className='ri-file-size-line' />}
                      label={formatFileSize(previewAttachment.fileSize)}
                    />
                  )}
                  {previewAttachment.uploadedByName && (
                    <Chip
                      size='small'
                      icon={<i className='ri-user-line' />}
                      label={previewAttachment.uploadedByName}
                    />
                  )}
                  <Chip
                    size='small'
                    icon={<i className='ri-calendar-line' />}
                    label={new Date(previewAttachment.uploadedAt).toLocaleDateString(
                      isAr ? 'ar-EG' : 'en-US',
                      { year: 'numeric', month: 'short', day: 'numeric' }
                    )}
                  />
                </Box>
              </DialogContent>
              <DialogActions>
                <Button onClick={() => setPreviewAttachment(null)} color='inherit'>
                  {t.form.actions.cancel}
                </Button>
                <Button
                  variant='contained'
                  component='a'
                  href={resolveFileUrl(previewAttachment.fileUrl)}
                  target='_blank'
                  rel='noopener noreferrer'
                  startIcon={<ExternalLink size={16} />}
                >
                  Open File
                </Button>
              </DialogActions>
            </>
          )}
        </Dialog>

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
                  <TeamMembersPanel
                    teamMembers={evacuation.teamMembers ?? []}
                    evacuationId={evacuation.id}
                    evacuationStatus={evacuation.status}
                    onSuccess={refreshEvacuation}
                  />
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
              onChange={(userId) => setEndCorrectiveActionUserId(userId)}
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
