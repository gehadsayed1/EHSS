'use client'

/**
 * AttachmentPreviewModal
 *
 * Redesigned preview modal.
 * - Images: full-bleed display with subtle checkerboard background
 * - Non-images: large icon + metadata card with gradient accent
 * - Compact header with file type badge
 * - Metadata strip (size, uploader, date) in a clean pill row
 * - Description shown in a soft inset box
 */

import Modal from '@mui/material/Modal'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Button from '@mui/material/Button'
import { useTheme } from '@mui/material/styles'

import type { Attachment } from '@/services/attachmentService'
import { isImageFile, getFileIcon, formatFileSize } from '@/services/attachmentService'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  attachment: Attachment | null
  open: boolean
  onClose: () => void
}

// ─── colour map (mirrors AttachmentList) ─────────────────────────────────────

const FILE_COLORS: Record<string, { bg: string; icon: string; gradient: string }> = {
  'ri-file-pdf-line': {
    bg: 'rgba(239,68,68,0.10)',
    icon: '#ef4444',
    gradient: 'linear-gradient(135deg,#fca5a5,#ef4444)'
  },
  'ri-file-word-line': {
    bg: 'rgba(59,130,246,0.10)',
    icon: '#3b82f6',
    gradient: 'linear-gradient(135deg,#93c5fd,#3b82f6)'
  },
  'ri-file-excel-line': {
    bg: 'rgba(34,197,94,0.10)',
    icon: '#22c55e',
    gradient: 'linear-gradient(135deg,#86efac,#22c55e)'
  },
  'ri-image-line': {
    bg: 'rgba(168,85,247,0.10)',
    icon: '#a855f7',
    gradient: 'linear-gradient(135deg,#d8b4fe,#a855f7)'
  },
  'ri-file-line': { bg: 'rgba(100,116,139,0.10)', icon: '#64748b', gradient: 'linear-gradient(135deg,#cbd5e1,#64748b)' }
}

function fileColors(icon: string) {
  return FILE_COLORS[icon] ?? FILE_COLORS['ri-file-line']
}

// ─── Metadata pill ────────────────────────────────────────────────────────────

const MetaPill = ({ icon, label }: { icon: string; label: string }) => (
  <Box
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 0.5,
      px: 1.25,
      py: 0.4,
      borderRadius: '20px',
      bgcolor: 'action.hover',
      border: '1px solid',
      borderColor: 'divider'
    }}
  >
    <i className={icon} style={{ fontSize: 12, opacity: 0.55 }} />
    <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 500, lineHeight: 1 }}>
      {label}
    </Typography>
  </Box>
)

// ─── Component ────────────────────────────────────────────────────────────────

const AttachmentPreviewModal = ({ attachment, open, onClose }: Props) => {
  const theme = useTheme()
  const t = useRiskTranslations()
  const at = t?.attachments

  if (!attachment) return null

  const isImage = isImageFile(attachment.fileName, attachment.fileType)
  const fileIcon = getFileIcon(attachment.fileName, attachment.fileType)
  const colors = fileColors(fileIcon)
  const ext = attachment.fileName.split('.').pop()?.toUpperCase() ?? ''

  const uploadedDate = attachment.uploadedAt
    ? new Date(attachment.uploadedAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
    : null

  return (
    <Modal open={open} onClose={onClose}>
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: { xs: '96%', sm: '82%', md: '68%', lg: '56%' },
          maxWidth: 860,
          maxHeight: '92vh',
          bgcolor: 'background.paper',
          borderRadius: '16px',
          boxShadow:
            theme.palette.mode === 'dark'
              ? '0 32px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.07)'
              : '0 32px 80px rgba(0,0,0,0.22), 0 0 0 1px rgba(0,0,0,0.05)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* ── Header ── */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            px: 2.5,
            py: 1.75,
            borderBottom: '1px solid',
            borderColor: 'divider',
            bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.015)'
          }}
        >
          {/* File type badge */}
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: '10px',
              background: colors.gradient,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              gap: 0.2,
              boxShadow: `0 3px 10px ${colors.bg}`
            }}
          >
            <i className={fileIcon} style={{ fontSize: 16, color: '#fff' }} />
            {ext && (
              <Typography
                component='span'
                sx={{
                  fontSize: '0.48rem',
                  fontWeight: 800,
                  color: 'rgba(255,255,255,0.9)',
                  letterSpacing: '0.04em',
                  lineHeight: 1
                }}
              >
                {ext}
              </Typography>
            )}
          </Box>

          {/* Name + size */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant='subtitle2' fontWeight={700} noWrap sx={{ lineHeight: 1.3 }}>
              {attachment.fileName}
            </Typography>
            <Typography variant='caption' color='text.disabled' sx={{ fontWeight: 500 }}>
              {formatFileSize(attachment.fileSize)}
            </Typography>
          </Box>

          {/* Close */}
          <IconButton
            onClick={onClose}
            size='small'
            sx={{
              flexShrink: 0,
              bgcolor: 'action.hover',
              '&:hover': { bgcolor: 'action.selected' }
            }}
          >
            <i className='ri-close-line' style={{ fontSize: 16 }} />
          </IconButton>
        </Box>

        {/* ── Body ── */}
        <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
          {/* Preview area */}
          {isImage ? (
            <Box
              sx={{
                // Checkerboard pattern signals transparency support
                backgroundImage:
                  theme.palette.mode === 'dark'
                    ? 'repeating-conic-gradient(rgba(255,255,255,0.04) 0% 25%, transparent 0% 50%)'
                    : 'repeating-conic-gradient(rgba(0,0,0,0.04) 0% 25%, transparent 0% 50%)',
                backgroundSize: '20px 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: 280,
                maxHeight: '55vh',
                overflow: 'hidden',
                p: 2
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={attachment.fileUrl}
                alt={attachment.fileName}
                style={{
                  maxWidth: '100%',
                  maxHeight: '52vh',
                  objectFit: 'contain',
                  borderRadius: 6,
                  boxShadow: '0 4px 24px rgba(0,0,0,0.18)',
                  display: 'block'
                }}
              />
            </Box>
          ) : (

            /* Non-image: large icon + "no preview" message */
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                py: 7,
                gap: 2,
                background:
                  theme.palette.mode === 'dark'
                    ? `radial-gradient(ellipse at 50% 0%, ${colors.bg} 0%, transparent 70%)`
                    : `radial-gradient(ellipse at 50% 0%, ${colors.bg} 0%, transparent 70%)`
              }}
            >
              <Box
                sx={{
                  width: 80,
                  height: 80,
                  borderRadius: '20px',
                  background: colors.gradient,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 0.5,
                  boxShadow: `0 8px 28px ${colors.bg}`
                }}
              >
                <i className={fileIcon} style={{ fontSize: 34, color: '#fff' }} />
                {ext && (
                  <Typography
                    component='span'
                    sx={{
                      fontSize: '0.6rem',
                      fontWeight: 800,
                      color: 'rgba(255,255,255,0.9)',
                      letterSpacing: '0.06em',
                      lineHeight: 1
                    }}
                  >
                    {ext}
                  </Typography>
                )}
              </Box>

              <Box sx={{ textAlign: 'center' }}>
                <Typography variant='body1' fontWeight={700} sx={{ mb: 0.5 }}>
                  {attachment.fileName}
                </Typography>
                <Typography variant='body2' color='text.secondary' sx={{ maxWidth: 320 }}>
                  {at?.previewNotAvailable ?? 'Preview not available for this file type. Click Open to view it.'}
                </Typography>
              </Box>
            </Box>
          )}

          {/* ── Metadata + description strip ── */}
          <Box sx={{ px: 2.5, pt: 2, pb: 2.5 }}>
            {/* Meta pills */}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 2 }}>
              <MetaPill icon='ri-hard-drive-2-line' label={formatFileSize(attachment.fileSize)} />
              {attachment.uploadedByName && <MetaPill icon='ri-user-line' label={attachment.uploadedByName} />}
              {uploadedDate && <MetaPill icon='ri-calendar-line' label={uploadedDate} />}
            </Box>

            {/* Descriptions */}
            {(attachment.description || attachment.descriptionAr) && (
              <Box
                sx={{
                  borderRadius: '10px',
                  border: '1px solid',
                  borderColor: 'divider',
                  bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
                  overflow: 'hidden'
                }}
              >
                {attachment.description && (
                  <Box
                    sx={{
                      px: 2,
                      py: 1.5,
                      borderBottom: attachment.descriptionAr ? '1px solid' : 'none',
                      borderColor: 'divider'
                    }}
                  >
                    <Typography
                      variant='caption'
                      sx={{
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                        color: 'text.disabled',
                        display: 'block',
                        mb: 0.5
                      }}
                    >
                      {at?.fields?.description ?? 'Description (EN)'}
                    </Typography>
                    <Typography variant='body2' color='text.primary' sx={{ lineHeight: 1.6 }}>
                      {attachment.description}
                    </Typography>
                  </Box>
                )}
                {attachment.descriptionAr && (
                  <Box sx={{ px: 2, py: 1.5 }}>
                    <Typography
                      variant='caption'
                      sx={{
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                        color: 'text.disabled',
                        display: 'block',
                        mb: 0.5
                      }}
                    >
                      {at?.fields?.descriptionAr ?? 'Description (AR)'}
                    </Typography>
                    <Typography variant='body2' color='text.primary' dir='rtl' sx={{ lineHeight: 1.6 }}>
                      {attachment.descriptionAr}
                    </Typography>
                  </Box>
                )}
              </Box>
            )}
          </Box>
        </Box>

        {/* ── Footer ── */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: 1.25,
            px: 2.5,
            py: 1.75,
            borderTop: '1px solid',
            borderColor: 'divider',
            bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.015)'
          }}
        >
          <Button
            variant='outlined'
            color='secondary'
            size='small'
            onClick={onClose}
            sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600 }}
          >
            {t?.common?.close ?? 'Close'}
          </Button>
          <PermissionGate permission={PERMISSIONS.RISKS.VIEW}>
            <Button
              variant='contained'
              size='small'
              startIcon={<i className='ri-external-link-line' style={{ fontSize: 14 }} />}
              component='a'
              href={attachment.fileUrl}
              target='_blank'
              rel='noopener noreferrer'
              sx={{
                borderRadius: '8px',
                textTransform: 'none',
                fontWeight: 600,
                background: colors.gradient,
                boxShadow: `0 4px 14px ${colors.bg}`,
                '&:hover': { boxShadow: `0 6px 18px ${colors.bg}`, filter: 'brightness(1.08)' }
              }}
            >
              {at?.openFile ?? 'Open File'}
            </Button>
          </PermissionGate>
        </Box>
      </Box>
    </Modal>
  )
}

export default AttachmentPreviewModal
