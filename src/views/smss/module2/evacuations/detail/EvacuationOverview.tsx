'use client'

import { useState } from 'react'

import {
  Box,
  Typography,
  Grid,
  Divider,
  Chip,
  IconButton,
  Tooltip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormHelperText,
  CircularProgress
} from '@mui/material'
import { useParams } from 'next/navigation'
import { Eye, ExternalLink, CheckCircle, Upload, FileText, X, Square } from 'lucide-react'

import { useEvacuationDetail } from './EvacuationDetailContext'
import EvacuationStatusBadge from '../components/EvacuationStatusBadge'
import { useEvacuationTranslations } from '@/hooks/useEvacuationTranslations'
import { useToast } from '@/views/smss/module2/useToast'
import { isImageFile, getFileIcon, formatFileSize, resolveFileUrl } from '@/services/attachmentService'
import type { EvacuationAttachmentDto, EvacuationCorrectiveActionDto } from '../types/evacuation-contracts'
import { completeCorrectiveActionAction } from '@/server/actions/evacuationActions'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'

const InfoRow = ({ label, value, icon }: { label: string; value: React.ReactNode; icon?: string }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
    <Typography
      variant='caption'
      fontWeight={600}
      color='text.secondary'
      sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.7rem' }}
    >
      {label}
    </Typography>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
      {icon && <i className={icon} style={{ fontSize: 14, opacity: 0.5 }} />}
      {typeof value === 'string' || typeof value === 'number' ? (
        <Typography variant='body2' fontWeight={500} color='text.primary'>
          {value || '—'}
        </Typography>
      ) : (
        value
      )}
    </Box>
  </Box>
)

const EvacuationOverview = () => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const { evacuation, refreshEvacuation } = useEvacuationDetail()
  const t = useEvacuationTranslations()
  const ov = t.detail.overview
  const { showToast, ToastElement } = useToast()

  const handleCorrectiveActionCompleted = (success: boolean, error?: string) => {
    if (success) {
      showToast(ov.completedLabel || 'Completed successfully', 'success')
    } else {
      showToast(error || 'Failed to complete corrective action', 'error')
    }
    refreshEvacuation()
  }

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Core details */}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <InfoRow
            label={ov.evacuationNumber}
            icon='ri-hashtag'
            value={
              <Typography variant='body2' fontWeight={700} sx={{ fontFamily: 'monospace', color: 'warning.dark' }}>
                {evacuation.evacuationNumber}
              </Typography>
            }
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <InfoRow
            label={ov.type}
            icon='ri-flag-line'
            value={
              <Chip
                size='small'
                label={evacuation.type === 0 ? t.type.drill : t.type.actual}
                sx={{
                  height: 22,
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  ...(evacuation.type === 0
                    ? { color: 'info.dark', bgcolor: 'info.lighter' }
                    : { color: 'error.dark', bgcolor: 'error.lighter' })
                }}
              />
            }
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <InfoRow
            label={ov.status}
            value={<EvacuationStatusBadge status={evacuation.status} statusName={evacuation.statusName} size='small' />}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <InfoRow label={ov.location} icon='ri-map-pin-line' value={evacuation.location} />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <InfoRow label={ov.scheduledDate} icon='ri-calendar-line' value={formatDate(evacuation.triggeredAt)} />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <InfoRow label={ov.createdBy} icon='ri-user-line' value={evacuation.createdByName} />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <InfoRow label={ov.startTime} icon='ri-play-circle-line' value={formatDate(evacuation.startTime)} />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <InfoRow label={ov.endTime} icon='ri-stop-circle-line' value={formatDate(evacuation.endTime)} />
        </Grid>

        {evacuation.actualTimeMinutes !== null && (
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <InfoRow
              label={ov.actualTime}
              icon='ri-timer-line'
              value={`${evacuation.actualTimeMinutes} ${t.common.minutes}`}
            />
          </Grid>
        )}

        {evacuation.targetTimeMinutes !== undefined && evacuation.targetTimeMinutes !== null && (
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <InfoRow
              label={ov.targetTime}
              icon='ri-timer-flash-line'
              value={`${evacuation.targetTimeMinutes} ${t.common.minutes}`}
            />
          </Grid>
        )}
      </Grid>

      <Divider />

      {/* Description */}
      <Box>
        <Typography
          variant='caption'
          fontWeight={600}
          color='text.secondary'
          sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.7rem', display: 'block', mb: 1 }}
        >
          {ov.description}
        </Typography>
        <Typography variant='body2' color='text.primary' sx={{ lineHeight: 1.7 }}>
          {evacuation.description || '—'}
        </Typography>
      </Box>

      {/* Findings */}
      {evacuation.findings && (
        <>
          <Divider />
          <Box>
            <Typography
              variant='caption'
              fontWeight={600}
              color='text.secondary'
              sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.7rem', display: 'block', mb: 1 }}
            >
              {ov.findings}
            </Typography>
            <Typography variant='body2' color='text.primary' sx={{ lineHeight: 1.7 }}>
              {evacuation.findings}
            </Typography>
          </Box>
        </>
      )}

      {/* Injuries */}
      {evacuation.hasInjuries && (
        <>
          <Divider />
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <i className='ri-first-aid-kit-line' style={{ fontSize: 16, color: 'var(--mui-palette-error-main)' }} />
              <Typography
                variant='caption'
                fontWeight={700}
                color='error.main'
                sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.7rem' }}
              >
                {ov.hasInjuries}
              </Typography>
            </Box>
            {evacuation.injuryDetails && (
              <Typography variant='body2' color='text.primary' sx={{ lineHeight: 1.7 }}>
                {evacuation.injuryDetails}
              </Typography>
            )}
          </Box>
        </>
      )}

      {/* General Procedures */}
      {evacuation.generalProcedures && evacuation.generalProcedures.length > 0 && (
        <>
          <Divider />
          <Box>
            <Typography
              variant='caption'
              fontWeight={600}
              color='text.secondary'
              sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.7rem', display: 'block', mb: 1.5 }}
            >
              {t.form.procedures.title}
              <Chip
                size='small'
                label={evacuation.generalProcedures.length}
                sx={{ ml: 1, height: 20, fontSize: '0.65rem', fontWeight: 700 }}
              />
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {evacuation.generalProcedures
                .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                .map((proc, idx) => (
                  <Box key={idx} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                    <Box
                      sx={{
                        width: 24,
                        height: 24,
                        borderRadius: '50%',
                        bgcolor: 'primary.lighter',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        mt: 0.25
                      }}
                    >
                      <Typography variant='caption' fontWeight={700} color='primary.main' sx={{ fontSize: '0.7rem' }}>
                        {proc.order ?? idx + 1}
                      </Typography>
                    </Box>
                    <Typography variant='body2' color='text.primary' sx={{ lineHeight: 1.6 }}>
                      {isAr ? proc.stepAr || proc.step || `—` : proc.step || proc.stepAr || `—`}
                    </Typography>
                  </Box>
                ))}
            </Box>
          </Box>
        </>
      )}

      {/* Assembly Points */}
      {evacuation.assemblyPoints && evacuation.assemblyPoints.length > 0 && (
        <>
          <Divider />
          <Box>
            <Typography
              variant='caption'
              fontWeight={600}
              color='text.secondary'
              sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.7rem', display: 'block', mb: 1.5 }}
            >
              {t.form.assemblyPoints.title}
              <Chip
                size='small'
                label={evacuation.assemblyPoints.length}
                sx={{ ml: 1, height: 20, fontSize: '0.65rem', fontWeight: 700 }}
              />
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {evacuation.assemblyPoints.map((ap, idx) => (
                <Box
                  key={idx}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.75,
                    px: 1.5,
                    py: 0.75,
                    borderRadius: '8px',
                    border: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'action.hover'
                  }}
                >
                  <i
                    className='ri-map-pin-2-line'
                    style={{ fontSize: 13, color: 'var(--mui-palette-primary-main)' }}
                  />
                  <Box>
                    <Typography variant='body2' fontWeight={600}>
                      {isAr ? ap.nameAr || ap.name || `—` : ap.name || ap.nameAr || `—`}
                    </Typography>
                    {ap.location && (
                      <Typography variant='caption' color='text.secondary'>
                        {ap.location}
                      </Typography>
                    )}
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        </>
      )}

      {/* Communication Channels */}
      {evacuation.communicationChannels && evacuation.communicationChannels.length > 0 && (
        <>
          <Divider />
          <Box>
            <Typography
              variant='caption'
              fontWeight={600}
              color='text.secondary'
              sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.7rem', display: 'block', mb: 1.5 }}
            >
              {t.form.channels.title}
              <Chip
                size='small'
                label={evacuation.communicationChannels.length}
                sx={{ ml: 1, height: 20, fontSize: '0.65rem', fontWeight: 700 }}
              />
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {evacuation.communicationChannels.map((ch, idx) => (
                <Box
                  key={idx}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.75,
                    px: 1.5,
                    py: 0.75,
                    borderRadius: '8px',
                    border: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'action.hover'
                  }}
                >
                  <i
                    className='ri-community-line'
                    style={{ fontSize: 13, color: 'var(--mui-palette-primary-main)' }}
                  />
                  <Box>
                    <Typography variant='body2' fontWeight={600}>
                      {isAr ? ch.channelAr || ch.channel || `—` : ch.channel || ch.channelAr || `—`}
                    </Typography>
                    {ch.contact && (
                      <Typography variant='caption' color='text.secondary'>
                        {ch.contact}
                      </Typography>
                    )}
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        </>
      )}

      {/* Attachments */}
      {evacuation.attachments && evacuation.attachments.length > 0 && (
        <>
          <Divider />
          <Box>
            <Typography
              variant='caption'
              fontWeight={600}
              color='text.secondary'
              sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.7rem', display: 'block', mb: 1.5 }}
            >
              Attachments
              <Chip
                size='small'
                label={evacuation.attachments.length}
                sx={{ ml: 1, height: 20, fontSize: '0.65rem', fontWeight: 700 }}
              />
            </Typography>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr', lg: '1fr 1fr 1fr 1fr' },
                gap: 1.5
              }}
            >
              {evacuation.attachments.map((att) => (
                <AttachmentCard key={att.id} attachment={att} isAr={isAr} />
              ))}
            </Box>
          </Box>
        </>
      )}

      {/* Corrective Actions */}
      {evacuation.correctiveActions && evacuation.correctiveActions.length > 0 && (
        <>
          <Divider />
          <Box>
            <Typography
              variant='caption'
              fontWeight={600}
              color='text.secondary'
              sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.7rem', display: 'block', mb: 1.5 }}
            >
              {ov.correctiveActions || 'Corrective Actions'}
              <Chip
                size='small'
                label={evacuation.correctiveActions.length}
                sx={{ ml: 1, height: 20, fontSize: '0.65rem', fontWeight: 700 }}
              />
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {evacuation.correctiveActions.map((ca) => (
                <CorrectiveActionRow
                  key={ca.id}
                  action={ca}
                  isAr={isAr}
                  onComplete={handleCorrectiveActionCompleted}
                />
              ))}
            </Box>
          </Box>
        </>
      )}
    </Box>
      {ToastElement}
    </>
  )
}

// ─── Attachment Card ───────────────────────────────────────────────────────────

const AttachmentCard = ({ attachment, isAr }: { attachment: EvacuationAttachmentDto; isAr: boolean }) => {
  const [previewOpen, setPreviewOpen] = useState(false)

  const isImage = isImageFile(attachment.fileName, attachment.fileType ?? undefined)
  const icon = getFileIcon(attachment.fileName, attachment.fileType ?? undefined)
  const url = resolveFileUrl(attachment.fileUrl)

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })

  return (
    <>
      <Box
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
        {isImage ? (
          <Box
            component='img'
            src={url}
            alt={attachment.fileName}
            sx={{
              width: '100%',
              height: 120,
              objectFit: 'cover',
              display: 'block',
              bgcolor: 'action.hover'
            }}
            onError={(e) => {
              ;(e.target as HTMLImageElement).style.display = 'none'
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

        <Box sx={{ px: 1.5, py: 1 }}>
          <Tooltip title={attachment.fileName}>
            <Typography variant='caption' fontWeight={600} noWrap sx={{ display: 'block', maxWidth: '100%' }}>
              {attachment.fileName}
            </Typography>
          </Tooltip>
          <Typography variant='caption' color='text.secondary'>
            {attachment.fileSize ? formatFileSize(attachment.fileSize) : ''}
            {attachment.uploadedByName ? ` · ${attachment.uploadedByName}` : ''}
          </Typography>
        </Box>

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
              onClick={() => setPreviewOpen(true)}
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
        </Box>
      </Box>

      <Dialog open={previewOpen} onClose={() => setPreviewOpen(false)} fullWidth maxWidth='md'>
        <DialogTitle sx={{ fontWeight: 700 }}>{attachment.fileName}</DialogTitle>
        <DialogContent>
          {attachment.description && (
            <Typography variant='body2' color='text.secondary' sx={{ mb: 2 }}>
              {attachment.description}
            </Typography>
          )}
          {isImage ? (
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
                src={url}
                alt={attachment.fileName}
                sx={{ maxWidth: '100%', maxHeight: 450, objectFit: 'contain' }}
              />
            </Box>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, py: 6 }}>
              <i className={icon} style={{ fontSize: 64, opacity: 0.3 }} />
              <Typography variant='body2' color='text.secondary'>
                {attachment.fileName}
              </Typography>
            </Box>
          )}
          <Box sx={{ display: 'flex', gap: 2, mt: 2, flexWrap: 'wrap' }}>
            {attachment.fileSize && (
              <Chip size='small' icon={<i className='ri-file-size-line' />} label={formatFileSize(attachment.fileSize)} />
            )}
            {attachment.uploadedByName && (
              <Chip size='small' icon={<i className='ri-user-line' />} label={attachment.uploadedByName} />
            )}
            <Chip
              size='small'
              icon={<i className='ri-calendar-line' />}
              label={formatDate(attachment.uploadedAt)}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPreviewOpen(false)} color='inherit'>
            Close
          </Button>
          <Button
            variant='contained'
            component='a'
            href={url}
            target='_blank'
            rel='noopener noreferrer'
            startIcon={<ExternalLink size={16} />}
          >
            Open File
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

// ─── Corrective Action Row ─────────────────────────────────────────────────────

const CorrectiveActionRow = ({
  action,
  isAr,
  onComplete
}: {
  action: EvacuationCorrectiveActionDto
  isAr: boolean
  onComplete: (success: boolean, error?: string) => void
}) => {
  const ov = useEvacuationTranslations().detail.overview
  const { evacuation } = useEvacuationDetail()

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const isCompleted = action.status === 'Completed'

  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false)
  const [completionNote, setCompletionNote] = useState('')
  const [completionNoteAr, setCompletionNoteAr] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [signature, setSignature] = useState<any>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleOpen = () => {
    setCompletionNote('')
    setCompletionNoteAr('')
    setSelectedFile(null)
    setSignature(null)
    setError('')
    setDialogOpen(true)
  }

  const handleClose = () => {
    if (submitting) return
    setDialogOpen(false)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0])
    }
  }

  const handleConfirm = async () => {
    if (!signature) {
      setError(ov.signatureRequired || 'Signature is required')
      return
    }

    setSubmitting(true)

    try {
      const result = await completeCorrectiveActionAction(action.id, evacuation.id)

      if (!result.success) {
        onComplete(false, result.error)
        setSubmitting(false)
        return
      }

      onComplete(true)
      handleClose()
    } catch {
      onComplete(false, 'Failed to complete corrective action')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 1.5,
          p: 2,
          borderRadius: '10px',
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: isCompleted ? 'success.lighter' : 'background.paper'
        }}
      >
        <Box
          sx={{
            mt: 0.25,
            width: 28,
            height: 28,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            bgcolor: isCompleted ? 'success.main' : 'warning.lighter'
          }}
        >
          {isCompleted ? (
            <CheckCircle size={14} color='white' />
          ) : (
            <i className='ri-error-warning-line' style={{ fontSize: 14, color: 'var(--mui-palette-warning-main)' }} />
          )}
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography variant='body2' fontWeight={600} color='text.primary'>
            {action.description}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1.5, mt: 0.5, flexWrap: 'wrap', alignItems: 'center' }}>
            <Chip
              size='small'
              icon={<i className='ri-user-line' style={{ fontSize: 12 }} />}
              label={isAr && action.assignedToUserNameAr ? action.assignedToUserNameAr : action.assignedToUserName}
              sx={{ height: 20, fontSize: '0.7rem' }}
            />
            <Chip
              size='small'
              label={isCompleted ? (ov.completedLabel || 'Completed') : 'Open'}
              color={isCompleted ? 'success' : 'warning'}
              sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700 }}
            />
            <Typography variant='caption' color='text.disabled'>
              Created: {formatDate(action.createdAt)}
            </Typography>
            {action.completedAt && (
              <Typography variant='caption' color='text.disabled'>
                Completed: {formatDate(action.completedAt)}
              </Typography>
            )}
          </Box>
        </Box>
        {!isCompleted && (
          <Button
            variant='contained'
            color='success'
            size='small'
            startIcon={<Square size={14} />}
            onClick={handleOpen}
            sx={{ flexShrink: 0, minWidth: 120, height: 32, fontSize: '0.75rem' }}
          >
            {ov.markComplete || 'Mark Complete'}
          </Button>
        )}
      </Box>

      <Dialog open={dialogOpen} onClose={handleClose} fullWidth maxWidth='sm'>
        <DialogTitle sx={{ fontWeight: 'bold' }}>
          {ov.completeDialogTitle || 'Complete Corrective Action'}
        </DialogTitle>
        <DialogContent dividers sx={{ py: 3 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <TextField
              fullWidth
              multiline
              rows={2}
              label={ov.completionNotes || 'Notes (English)'}
              placeholder={ov.completionNotePlaceholder || 'Enter completion notes...'}
              value={completionNote}
              onChange={e => setCompletionNote(e.target.value)}
            />
            <TextField
              fullWidth
              multiline
              rows={2}
              label={ov.completionNotesAr || 'Notes (Arabic)'}
              placeholder={ov.completionNotePlaceholder || 'Enter completion notes...'}
              value={completionNoteAr}
              onChange={e => setCompletionNoteAr(e.target.value)}
            />
            <Box>
              <input
                accept='image/*,.pdf'
                style={{ display: 'none' }}
                id='corrective-action-file'
                type='file'
                onChange={handleFileChange}
              />
              <label htmlFor='corrective-action-file'>
                <Button variant='outlined' component='span' startIcon={<Upload size={16} />}>
                  {selectedFile
                    ? selectedFile.name
                    : (ov.uploadAttachment || 'Upload Attachment')}
                </Button>
              </label>
              {selectedFile && (
                <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <FileText size={14} />
                  <Typography variant='caption'>{selectedFile.name}</Typography>
                  <IconButton size='small' color='error' onClick={() => setSelectedFile(null)}>
                    <X size={14} />
                  </IconButton>
                </Box>
              )}
            </Box>
            <Box textAlign='center'>
              <Typography variant='body2' sx={{ mb: 1.5, fontWeight: 600 }}>
                {ov.signatureRequired || 'Digital Signature Required'}
              </Typography>
              <SignaturePadField
                value={signature}
                onChange={val => {
                  setSignature(val)
                  setError('')
                }}
              />
              {error && (
                <FormHelperText error sx={{ textAlign: 'center', mt: 1 }}>
                  {error}
                </FormHelperText>
              )}
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button onClick={handleClose} color='inherit' disabled={submitting}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            variant='contained'
            color='success'
            disabled={submitting}
            sx={{ minWidth: 120 }}
          >
            {submitting ? (
              <CircularProgress size={20} color='inherit' />
            ) : (
              (ov.confirmCompletion || 'Confirm Completion')
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default EvacuationOverview
