'use client'

/**
 * AttachmentList
 *
 * Redesigned attachment card grid.
 * - Image cards: full-bleed thumbnail with overlay action bar on hover
 * - File cards: icon + metadata in a clean horizontal layout
 * - Consistent 8px border-radius throughout (no overflow clipping issues)
 * - Smooth hover elevation + border accent
 * - Action buttons in a pill-shaped toolbar, never overlapping content
 */

import { useState } from 'react'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import CircularProgress from '@mui/material/CircularProgress'

import type { Attachment } from '@/services/attachmentService'
import { isImageFile, getFileIcon, formatFileSize } from '@/services/attachmentService'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import DeleteConfirmDialog from '@/components/dialogs/DeleteConfirmDialog'
import AttachmentPreviewModal from './AttachmentPreviewModal'

// ─── colour map for file types ────────────────────────────────────────────────

const FILE_COLORS: Record<string, { bg: string; icon: string; accent: string }> = {
  'ri-file-pdf-line': { bg: 'rgba(239,68,68,0.10)', icon: '#ef4444', accent: '#ef4444' },
  'ri-file-word-line': { bg: 'rgba(59,130,246,0.10)', icon: '#3b82f6', accent: '#3b82f6' },
  'ri-file-excel-line': { bg: 'rgba(34,197,94,0.10)', icon: '#22c55e', accent: '#22c55e' },
  'ri-image-line': { bg: 'rgba(168,85,247,0.10)', icon: '#a855f7', accent: '#a855f7' },
  'ri-file-line': { bg: 'rgba(100,116,139,0.10)', icon: '#64748b', accent: '#64748b' }
}

function fileColors(icon: string) {
  return FILE_COLORS[icon] ?? FILE_COLORS['ri-file-line']
}

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  attachments: Attachment[]
  loading: boolean
  deleting: boolean
  onDelete: (attachment: Attachment) => void
  onDeleteConfirm: () => void
  onDeleteCancel: () => void
  deleteTarget: Attachment | null
}

// ─── Empty state ──────────────────────────────────────────────────────────────

const EmptyState = ({ message }: { message: string }) => (
  <Box
    sx={{
      py: 7,
      textAlign: 'center',
      border: '2px dashed',
      borderColor: 'divider',
      borderRadius: '12px',
      bgcolor: theme => (theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.01)')
    }}
  >
    <Box
      sx={{
        width: 52,
        height: 52,
        borderRadius: '14px',
        bgcolor: 'action.selected',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        mb: 1.5
      }}
    >
      <i className='ri-attachment-2' style={{ fontSize: 26, opacity: 0.4 }} />
    </Box>
    <Typography variant='body2' color='text.disabled' sx={{ fontWeight: 500 }}>
      {message}
    </Typography>
  </Box>
)

// ─── Action toolbar ───────────────────────────────────────────────────────────
// Shared pill-shaped row of icon buttons used by both card variants.

const ActionBar = ({
  attachment,
  onPreview,
  onDelete,
  overlay = false
}: {
  attachment: Attachment
  onPreview: (a: Attachment) => void
  onDelete: (a: Attachment) => void
  overlay?: boolean
}) => {
  const t = useRiskTranslations()
  const at = t?.attachments

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 0.25,
        ...(overlay
          ? {
              // Floating pill on image cards
              position: 'absolute',
              bottom: 8,
              right: 8,
              bgcolor: 'rgba(0,0,0,0.55)',
              backdropFilter: 'blur(6px)',
              borderRadius: '20px',
              px: 0.5,
              py: 0.25
            }
          : {
              // Inline row on file cards
              borderTop: '1px solid',
              borderColor: 'divider',
              pt: 1,
              mt: 1,
              justifyContent: 'flex-end'
            })
      }}
    >
      <PermissionGate permission={PERMISSIONS.RISKS.VIEW}>
        <Tooltip title={at?.preview ?? 'Preview'}>
          <IconButton
            size='small'
            onClick={() => onPreview(attachment)}
            sx={{
              color: overlay ? 'rgba(255,255,255,0.85)' : 'text.secondary',
              '&:hover': {
                color: overlay ? '#fff' : 'primary.main',
                bgcolor: overlay ? 'rgba(255,255,255,0.12)' : undefined
              }
            }}
          >
            <i className='ri-eye-line' style={{ fontSize: 15 }} />
          </IconButton>
        </Tooltip>
      </PermissionGate>

      <PermissionGate permission={PERMISSIONS.RISKS.VIEW}>
        <Tooltip title={at?.openFile ?? 'Open'}>
          <IconButton
            size='small'
            component='a'
            href={attachment.fileUrl}
            target='_blank'
            rel='noopener noreferrer'
            sx={{
              color: overlay ? 'rgba(255,255,255,0.85)' : 'text.secondary',
              '&:hover': {
                color: overlay ? '#fff' : 'primary.main',
                bgcolor: overlay ? 'rgba(255,255,255,0.12)' : undefined
              }
            }}
          >
            <i className='ri-external-link-line' style={{ fontSize: 15 }} />
          </IconButton>
        </Tooltip>
      </PermissionGate>

      <PermissionGate permission={PERMISSIONS.RISKS.EDIT}>
        <Tooltip title={t?.common?.delete ?? 'Delete'}>
          <IconButton
            size='small'
            onClick={() => onDelete(attachment)}
            sx={{
              color: overlay ? 'rgba(255,100,100,0.9)' : 'error.main',
              '&:hover': { bgcolor: overlay ? 'rgba(239,68,68,0.18)' : 'error.lighter' }
            }}
          >
            <i className='ri-delete-bin-line' style={{ fontSize: 15 }} />
          </IconButton>
        </Tooltip>
      </PermissionGate>
    </Box>
  )
}

// ─── Image card ───────────────────────────────────────────────────────────────

const ImageCard = ({
  attachment,
  onPreview,
  onDelete
}: {
  attachment: Attachment
  onPreview: (a: Attachment) => void
  onDelete: (a: Attachment) => void
}) => {
  const [hovered, setHovered] = useState(false)

  return (
    <Box
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      sx={{
        position: 'relative',
        borderRadius: '10px',
        overflow: 'hidden',
        border: '1px solid',
        borderColor: hovered ? 'primary.light' : 'divider',
        boxShadow: hovered
          ? '0 8px 24px rgba(var(--mui-palette-primary-mainChannel) / 0.18)'
          : '0 1px 4px rgba(0,0,0,0.06)',
        transition: 'border-color 0.2s, box-shadow 0.2s',
        cursor: 'pointer',
        bgcolor: 'background.paper'
      }}
    >
      {/* Thumbnail */}
      <Box onClick={() => onPreview(attachment)} sx={{ height: 140, overflow: 'hidden', display: 'block' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={attachment.fileUrl}
          alt={attachment.fileName}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
            transform: hovered ? 'scale(1.04)' : 'scale(1)',
            transition: 'transform 0.3s ease'
          }}
        />
      </Box>

      {/* Gradient scrim + action bar — always visible, more opaque on hover */}
      <Box
        sx={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          background: hovered
            ? 'linear-gradient(to top, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.18) 60%, transparent 100%)'
            : 'linear-gradient(to top, rgba(0,0,0,0.48) 0%, transparent 60%)',
          transition: 'background 0.25s',
          pt: 4,
          pb: 0.5,
          px: 1,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 1
        }}
      >
        {/* File name */}
        <Typography
          variant='caption'
          fontWeight={600}
          noWrap
          sx={{ color: '#fff', flex: 1, minWidth: 0, pb: 0.5, pl: 0.5, textShadow: '0 1px 3px rgba(0,0,0,0.5)' }}
        >
          {attachment.fileName}
        </Typography>

        {/* Actions */}
        <ActionBar attachment={attachment} onPreview={onPreview} onDelete={onDelete} overlay />
      </Box>
    </Box>
  )
}

// ─── File card ────────────────────────────────────────────────────────────────

const FileCard = ({
  attachment,
  onPreview,
  onDelete
}: {
  attachment: Attachment
  onPreview: (a: Attachment) => void
  onDelete: (a: Attachment) => void
}) => {
  const [hovered, setHovered] = useState(false)
  const fileIcon = getFileIcon(attachment.fileName, attachment.fileType)
  const colors = fileColors(fileIcon)

  // Extension badge
  const ext = attachment.fileName.split('.').pop()?.toUpperCase() ?? ''

  return (
    <Box
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      sx={{
        borderRadius: '10px',
        border: '1px solid',
        borderColor: hovered ? colors.accent : 'divider',
        boxShadow: hovered ? `0 6px 20px ${colors.bg}` : '0 1px 4px rgba(0,0,0,0.06)',
        transition: 'border-color 0.2s, box-shadow 0.2s',
        bgcolor: 'background.paper',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* Top accent strip */}
      <Box sx={{ height: 3, bgcolor: colors.accent, opacity: hovered ? 1 : 0.35, transition: 'opacity 0.2s' }} />

      <Box sx={{ p: 1.5, flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Icon + name row */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25, mb: 1 }}>
          {/* Icon badge */}
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: '10px',
              bgcolor: colors.bg,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              gap: 0.25
            }}
          >
            <i className={fileIcon} style={{ fontSize: 18, color: colors.icon }} />
            {ext && (
              <Typography
                component='span'
                sx={{
                  fontSize: '0.52rem',
                  fontWeight: 800,
                  color: colors.icon,
                  letterSpacing: '0.04em',
                  lineHeight: 1,
                  textTransform: 'uppercase'
                }}
              >
                {ext}
              </Typography>
            )}
          </Box>

          {/* Name + size */}
          <Box sx={{ flex: 1, minWidth: 0, pt: 0.25 }}>
            <Typography
              variant='body2'
              fontWeight={700}
              noWrap
              title={attachment.fileName}
              sx={{ lineHeight: 1.35, color: 'text.primary' }}
            >
              {attachment.fileName}
            </Typography>
            <Typography variant='caption' color='text.disabled' sx={{ fontWeight: 500 }}>
              {formatFileSize(attachment.fileSize)}
            </Typography>
          </Box>
        </Box>

        {/* Description */}
        {attachment.description && (
          <Typography
            variant='caption'
            color='text.secondary'
            sx={{
              mb: 1,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              lineHeight: 1.5
            }}
          >
            {attachment.description}
          </Typography>
        )}

        {/* Uploader row */}
        {attachment.uploadedByName && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
            <Box
              sx={{
                width: 16,
                height: 16,
                borderRadius: '50%',
                bgcolor: 'action.selected',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <i className='ri-user-line' style={{ fontSize: 9, opacity: 0.6 }} />
            </Box>
            <Typography variant='caption' color='text.disabled' noWrap sx={{ fontWeight: 500 }}>
              {attachment.uploadedByName}
            </Typography>
          </Box>
        )}

        {/* Action bar */}
        <ActionBar attachment={attachment} onPreview={onPreview} onDelete={onDelete} />
      </Box>
    </Box>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

const AttachmentList = ({
  attachments,
  loading,
  deleting,
  onDelete,
  onDeleteConfirm,
  onDeleteCancel,
  deleteTarget
}: Props) => {
  const t = useRiskTranslations()
  const at = t?.attachments
  const [previewAttachment, setPreviewAttachment] = useState<Attachment | null>(null)

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
        <CircularProgress size={28} />
      </Box>
    )
  }

  if (attachments.length === 0) {
    return <EmptyState message={at?.empty ?? 'No attachments yet. Upload files using the form above.'} />
  }

  return (
    <>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            md: 'repeat(3, 1fr)',
            lg: 'repeat(4, 1fr)'
          },
          gap: 2
        }}
      >
        {attachments.map(attachment =>
          isImageFile(attachment.fileName, attachment.fileType) ? (
            <ImageCard
              key={attachment.id}
              attachment={attachment}
              onPreview={setPreviewAttachment}
              onDelete={onDelete}
            />
          ) : (
            <FileCard
              key={attachment.id}
              attachment={attachment}
              onPreview={setPreviewAttachment}
              onDelete={onDelete}
            />
          )
        )}
      </Box>

      <AttachmentPreviewModal
        attachment={previewAttachment}
        open={!!previewAttachment}
        onClose={() => setPreviewAttachment(null)}
      />

      <DeleteConfirmDialog
        open={!!deleteTarget}
        itemName={deleteTarget?.fileName ?? ''}
        deleting={deleting}
        onClose={onDeleteCancel}
        onConfirm={onDeleteConfirm}
      />
    </>
  )
}

export default AttachmentList
