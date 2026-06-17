'use client'

import { useState, useEffect } from 'react'

import { useRouter } from 'next/navigation'

import {
  Box, Typography, Button, IconButton, Tooltip, CircularProgress, Alert,
  Modal
} from '@mui/material'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { useTaskTranslations } from '@/hooks/useTaskTranslations'
import { uploadTaskAttachmentAction, deleteTaskAttachmentAction } from '@/server/actions/taskActions'
import { isImageFile, getFileIcon, formatFileSize, resolveFileUrl } from '@/services/attachmentService'
import DeleteConfirmDialog from '@/components/dialogs/DeleteConfirmDialog'
import type { AttachmentDTO } from '@/server/queries/taskQueries'

const FILE_COLORS: Record<string, { bg: string; icon: string; accent: string; gradient: string }> = {
  'ri-file-pdf-line': { bg: 'rgba(239,68,68,0.10)', icon: '#ef4444', accent: '#ef4444', gradient: 'linear-gradient(135deg,#fca5a5,#ef4444)' },
  'ri-file-word-line': { bg: 'rgba(59,130,246,0.10)', icon: '#3b82f6', accent: '#3b82f6', gradient: 'linear-gradient(135deg,#93c5fd,#3b82f6)' },
  'ri-file-excel-line': { bg: 'rgba(34,197,94,0.10)', icon: '#22c55e', accent: '#22c55e', gradient: 'linear-gradient(135deg,#86efac,#22c55e)' },
  'ri-image-line': { bg: 'rgba(168,85,247,0.10)', icon: '#a855f7', accent: '#a855f7', gradient: 'linear-gradient(135deg,#d8b4fe,#a855f7)' },
  'ri-file-line': { bg: 'rgba(100,116,139,0.10)', icon: '#64748b', accent: '#64748b', gradient: 'linear-gradient(135deg,#cbd5e1,#64748b)' }
}

function fileColors(icon: string) {
  return FILE_COLORS[icon] ?? FILE_COLORS['ri-file-line']
}

const MAX_FILE_SIZE = 20 * 1024 * 1024

interface Props {
  taskId: string
  initialAttachments?: AttachmentDTO[]
}

const MetaPill = ({ icon, label }: { icon: string; label: string }) => (
  <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, px: 1.25, py: 0.4, borderRadius: '20px', bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider' }}>
    <i className={icon} style={{ fontSize: 12, opacity: 0.55 }} />
    <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 500, lineHeight: 1 }}>{label}</Typography>
  </Box>
)

const ActionBar = ({ attachment, fileUrl, onPreview, onDelete, overlay = false }: {
  attachment: AttachmentDTO; fileUrl: string; onPreview: (a: AttachmentDTO) => void; onDelete: (a: AttachmentDTO) => void; overlay?: boolean
}) => (
  <Box sx={{
    display: 'flex', alignItems: 'center', gap: 0.25,
    ...(overlay
      ? { position: 'absolute', bottom: 8, right: 8, bgcolor: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(6px)', borderRadius: '20px', px: 0.5, py: 0.25 }
      : { borderTop: '1px solid', borderColor: 'divider', pt: 1, mt: 1, justifyContent: 'flex-end' })
  }}>
    <PermissionGate permission={PERMISSIONS.TASKS.VIEW}>
      <Tooltip title='Preview'>
        <IconButton size='small' onClick={() => onPreview(attachment)} sx={{ color: overlay ? 'rgba(255,255,255,0.85)' : 'text.secondary', '&:hover': { color: overlay ? '#fff' : 'primary.main', bgcolor: overlay ? 'rgba(255,255,255,0.12)' : undefined } }}>
          <i className='ri-eye-line' style={{ fontSize: 15 }} />
        </IconButton>
      </Tooltip>
    </PermissionGate>
    <PermissionGate permission={PERMISSIONS.TASKS.VIEW}>
      <Tooltip title='Open'>
        <span>
          <IconButton size='small' component='a' href={fileUrl} target='_blank' rel='noopener noreferrer' disabled={!fileUrl} sx={{ color: overlay ? 'rgba(255,255,255,0.85)' : 'text.secondary', '&:hover': { color: overlay ? '#fff' : 'primary.main', bgcolor: overlay ? 'rgba(255,255,255,0.12)' : undefined }, ...(overlay && !fileUrl ? { opacity: 0.35, pointerEvents: 'none' } : {}) }}>
            <i className='ri-external-link-line' style={{ fontSize: 15 }} />
          </IconButton>
        </span>
      </Tooltip>
    </PermissionGate>
    <PermissionGate permission={PERMISSIONS.TASKS.EDIT}>
      <Tooltip title='Delete'>
        <IconButton size='small' onClick={() => onDelete(attachment)} sx={{ color: overlay ? 'rgba(255,100,100,0.9)' : 'error.main', '&:hover': { bgcolor: overlay ? 'rgba(239,68,68,0.18)' : 'error.lighter' } }}>
          <i className='ri-delete-bin-line' style={{ fontSize: 15 }} />
        </IconButton>
      </Tooltip>
    </PermissionGate>
  </Box>
)

const ImageCard = ({ attachment, fileUrl, onPreview, onDelete }: {
  attachment: AttachmentDTO; fileUrl: string; onPreview: (a: AttachmentDTO) => void; onDelete: (a: AttachmentDTO) => void
}) => {
  const [hovered, setHovered] = useState(false)

  return (
    <Box onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      sx={{ position: 'relative', borderRadius: '10px', overflow: 'hidden', border: '1px solid', borderColor: hovered ? 'primary.light' : 'divider', boxShadow: hovered ? '0 8px 24px rgba(var(--mui-palette-primary-mainChannel) / 0.18)' : '0 1px 4px rgba(0,0,0,0.06)', transition: 'border-color 0.2s, box-shadow 0.2s', cursor: 'pointer', bgcolor: 'background.paper' }}>
      <Box onClick={() => onPreview(attachment)} sx={{ height: 140, overflow: 'hidden', display: 'block', bgcolor: 'action.hover' }}>
        {fileUrl && <img src={fileUrl} alt={attachment.fileName} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transform: hovered ? 'scale(1.04)' : 'scale(1)', transition: 'transform 0.3s ease' }} />}
      </Box>
      <Box sx={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: hovered ? 'linear-gradient(to top, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.18) 60%, transparent 100%)' : 'linear-gradient(to top, rgba(0,0,0,0.48) 0%, transparent 60%)', transition: 'background 0.25s', pt: 4, pb: 0.5, px: 1, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 1 }}>
        <Typography variant='caption' fontWeight={600} noWrap sx={{ color: '#fff', flex: 1, minWidth: 0, pb: 0.5, pl: 0.5, textShadow: '0 1px 3px rgba(0,0,0,0.5)' }}>
          {attachment.fileName}
        </Typography>
        <ActionBar attachment={attachment} fileUrl={fileUrl} onPreview={onPreview} onDelete={onDelete} overlay />
      </Box>
    </Box>
  )
}

const FileCard = ({ attachment, fileUrl, onPreview, onDelete }: {
  attachment: AttachmentDTO; fileUrl: string; onPreview: (a: AttachmentDTO) => void; onDelete: (a: AttachmentDTO) => void
}) => {
  const [hovered, setHovered] = useState(false)
  const fileIcon = getFileIcon(attachment.fileName, attachment.contentType)
  const colors = fileColors(fileIcon)
  const ext = attachment.fileName.split('.').pop()?.toUpperCase() ?? ''

  return (
    <Box onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      sx={{ borderRadius: '10px', border: '1px solid', borderColor: hovered ? colors.accent : 'divider', boxShadow: hovered ? `0 6px 20px ${colors.bg}` : '0 1px 4px rgba(0,0,0,0.06)', transition: 'border-color 0.2s, box-shadow 0.2s', bgcolor: 'background.paper', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ height: 3, bgcolor: colors.accent, opacity: hovered ? 1 : 0.35, transition: 'opacity 0.2s' }} />
      <Box sx={{ p: 1.5, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25, mb: 1 }}>
          <Box sx={{ width: 40, height: 40, borderRadius: '10px', bgcolor: colors.bg, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexShrink: 0, gap: 0.25 }}>
            <i className={fileIcon} style={{ fontSize: 18, color: colors.icon }} />
            {ext && <Typography component='span' sx={{ fontSize: '0.52rem', fontWeight: 800, color: colors.icon, letterSpacing: '0.04em', lineHeight: 1, textTransform: 'uppercase' }}>{ext}</Typography>}
          </Box>
          <Box sx={{ flex: 1, minWidth: 0, pt: 0.25 }}>
            <Typography variant='body2' fontWeight={700} noWrap title={attachment.fileName} sx={{ lineHeight: 1.35, color: 'text.primary' }}>
              {attachment.fileName}
            </Typography>
            <Typography variant='caption' color='text.disabled' sx={{ fontWeight: 500 }}>
              {formatFileSize(attachment.fileSize)}
            </Typography>
          </Box>
        </Box>
        {attachment.uploadedByName && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
            <Box sx={{ width: 16, height: 16, borderRadius: '50%', bgcolor: 'action.selected', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <i className='ri-user-line' style={{ fontSize: 9, opacity: 0.6 }} />
            </Box>
            <Typography variant='caption' color='text.disabled' noWrap sx={{ fontWeight: 500 }}>
              {attachment.uploadedByName}
            </Typography>
          </Box>
        )}
        <ActionBar attachment={attachment} fileUrl={fileUrl} onPreview={onPreview} onDelete={onDelete} />
      </Box>
    </Box>
  )
}

const AttachmentPreviewModal = ({ attachment, fileUrl, open, onClose }: {
  attachment: AttachmentDTO | null; fileUrl: string; open: boolean; onClose: () => void
}) => {
  if (!attachment) return null

  const isImage = isImageFile(attachment.fileName, attachment.contentType)
  const fileIcon = getFileIcon(attachment.fileName, attachment.contentType)
  const colors = fileColors(fileIcon)
  const ext = attachment.fileName.split('.').pop()?.toUpperCase() ?? ''

  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: { xs: '96%', sm: '82%', md: '68%', lg: '56%' }, maxWidth: 860, maxHeight: '92vh', bgcolor: 'background.paper', borderRadius: '16px', boxShadow: '0 32px 80px rgba(0,0,0,0.22), 0 0 0 1px rgba(0,0,0,0.05)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2.5, py: 1.75, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ width: 38, height: 38, borderRadius: '10px', background: colors.gradient ?? colors.icon, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexShrink: 0, gap: 0.2, boxShadow: `0 3px 10px ${colors.bg}` }}>
            <i className={fileIcon} style={{ fontSize: 16, color: '#fff' }} />
            {ext && <Typography component='span' sx={{ fontSize: '0.48rem', fontWeight: 800, color: 'rgba(255,255,255,0.9)', letterSpacing: '0.04em', lineHeight: 1 }}>{ext}</Typography>}
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant='subtitle2' fontWeight={700} noWrap sx={{ lineHeight: 1.3 }}>{attachment.fileName}</Typography>
            <Typography variant='caption' color='text.disabled' sx={{ fontWeight: 500 }}>{formatFileSize(attachment.fileSize)}</Typography>
          </Box>
          <IconButton onClick={onClose} size='small' sx={{ flexShrink: 0, bgcolor: 'action.hover', '&:hover': { bgcolor: 'action.selected' } }}>
            <i className='ri-close-line' style={{ fontSize: 16 }} />
          </IconButton>
        </Box>

        <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
          {isImage ? (
            <Box sx={{ backgroundImage: 'repeating-conic-gradient(rgba(0,0,0,0.04) 0% 25%, transparent 0% 50%)', backgroundSize: '20px 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 280, maxHeight: '55vh', overflow: 'hidden', p: 2 }}>
              {fileUrl && <img src={fileUrl} alt={attachment.fileName} style={{ maxWidth: '100%', maxHeight: '52vh', objectFit: 'contain', borderRadius: 6, boxShadow: '0 4px 24px rgba(0,0,0,0.18)', display: 'block' }} />}
            </Box>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 7, gap: 2, background: `radial-gradient(ellipse at 50% 0%, ${colors.bg} 0%, transparent 70%)` }}>
              <Box sx={{ width: 80, height: 80, borderRadius: '20px', background: colors.gradient ?? colors.icon, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 0.5, boxShadow: `0 8px 28px ${colors.bg}` }}>
                <i className={fileIcon} style={{ fontSize: 34, color: '#fff' }} />
                {ext && <Typography component='span' sx={{ fontSize: '0.6rem', fontWeight: 800, color: 'rgba(255,255,255,0.9)', letterSpacing: '0.06em', lineHeight: 1 }}>{ext}</Typography>}
              </Box>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant='body1' fontWeight={700} sx={{ mb: 0.5 }}>{attachment.fileName}</Typography>
                <Typography variant='body2' color='text.secondary' sx={{ maxWidth: 320 }}>
                  Preview not available for this file type. Click Open to view it.
                </Typography>
              </Box>
            </Box>
          )}

          <Box sx={{ px: 2.5, pt: 2, pb: 2.5 }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 2 }}>
              <MetaPill icon='ri-hard-drive-2-line' label={formatFileSize(attachment.fileSize)} />
              {attachment.uploadedByName && <MetaPill icon='ri-user-line' label={attachment.uploadedByName} />}
              {attachment.createdAt && <MetaPill icon='ri-calendar-line' label={new Date(attachment.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })} />}
            </Box>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 1.25, px: 2.5, py: 1.75, borderTop: '1px solid', borderColor: 'divider' }}>
          <Button variant='outlined' color='secondary' size='small' onClick={onClose} sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600 }}>
            Close
          </Button>
          <Button variant='contained' size='small' startIcon={<i className='ri-external-link-line' style={{ fontSize: 14 }} />} component='a' href={fileUrl} target='_blank' rel='noopener noreferrer' disabled={!fileUrl}
            sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600, background: colors.gradient ?? colors.icon, boxShadow: `0 4px 14px ${colors.bg}`, '&:hover': { boxShadow: `0 6px 18px ${colors.bg}`, filter: 'brightness(1.08)' }, ...(!fileUrl ? { opacity: 0.5, pointerEvents: 'none' } : {}) }}>
            Open File
          </Button>
        </Box>
      </Box>
    </Modal>
  )
}

const TaskAttachments = ({ taskId, initialAttachments = [] }: Props) => {
  const router = useRouter()
  const t = useTaskTranslations()
  const attT = t?.detail?.attachments

  const [attachments, setAttachments] = useState<AttachmentDTO[]>(initialAttachments)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<AttachmentDTO | null>(null)
  const [previewAttachment, setPreviewAttachment] = useState<AttachmentDTO | null>(null)

  useEffect(() => {
    setAttachments(initialAttachments)
  }, [initialAttachments])

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]

    if (!file) return

    if (file.size > MAX_FILE_SIZE) {
      setError(`File exceeds 20MB limit (${(file.size / 1024 / 1024).toFixed(1)}MB)`)
      e.target.value = ''

      return
    }

    setUploading(true)
    setError(null)

    try {
      const formData = new FormData()

      formData.append('file', file)
      const result = await uploadTaskAttachmentAction(taskId, formData)

      if (result.success) {
        e.target.value = ''
        router.refresh()
      } else {
        setError(result.error ?? 'Upload failed')
      }
    } catch {
      setError('Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (attachment: AttachmentDTO) => {
    setDeleteTarget(attachment)
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setDeleting(true)

    try {
      const result = await deleteTaskAttachmentAction(taskId, deleteTarget.id)

      if (result.success) {
        setDeleteTarget(null)
        router.refresh()
      } else {
        setError(result.error ?? (attT?.deleteFailed ?? 'Failed to delete attachment'))
      }
    } catch {
      setError(attT?.deleteFailed ?? 'Failed to delete attachment')
    } finally {
      setDeleting(false)
    }
  }

  const previewFileUrl = previewAttachment ? resolveFileUrl(previewAttachment.fileUrl) : ''

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{ width: 36, height: 36, borderRadius: '10px', bgcolor: 'info.lighter', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className='ri-attachment-line' style={{ fontSize: 17, color: 'var(--mui-palette-info-main)' }} />
          </Box>
          <Box>
            <Typography variant='subtitle1' fontWeight={700}>
              {attT?.title ?? 'Attachments'}
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              {attT?.subtitle ?? 'Uploaded images, videos, and documents'}
            </Typography>
          </Box>
        </Box>
        <PermissionGate permission={PERMISSIONS.TASKS.EDIT}>
          <Button
            component='label'
            variant='outlined'
            size='small'
            startIcon={uploading ? <CircularProgress size={14} /> : <i className='ri-upload-line' />}
            disabled={uploading}
            sx={{ borderRadius: '10px', fontWeight: 600, textTransform: 'none' }}
          >
            {uploading ? 'Uploading...' : (attT?.upload ?? 'Upload File')}
            <input type='file' hidden onChange={handleUpload} accept='.jpg,.jpeg,.png,.gif,.webp,.svg,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.mp4,.avi,.mov,.mkv' />
          </Button>
        </PermissionGate>
      </Box>

      {error && (
        <Alert severity='error' sx={{ mb: 2, borderRadius: '10px' }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {attachments.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 6, border: '2px dashed', borderColor: 'divider', borderRadius: '14px' }}>
          <i className='ri-file-search-line' style={{ fontSize: 40, opacity: 0.2 }} />
          <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>
            {attT?.empty ?? 'No attachments uploaded yet'}
          </Typography>
        </Box>
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)', lg: 'repeat(4, 1fr)' }, gap: 2 }}>
          {attachments.map(att => {
            const fileUrl = resolveFileUrl(att.fileUrl)

            return isImageFile(att.fileName, att.contentType) ? (
              <ImageCard key={att.id} attachment={att} fileUrl={fileUrl} onPreview={setPreviewAttachment} onDelete={handleDelete} />
            ) : (
              <FileCard key={att.id} attachment={att} fileUrl={fileUrl} onPreview={setPreviewAttachment} onDelete={handleDelete} />
            )
          })}
        </Box>
      )}

      <AttachmentPreviewModal attachment={previewAttachment} fileUrl={previewFileUrl} open={!!previewAttachment} onClose={() => setPreviewAttachment(null)} />

      <DeleteConfirmDialog
        open={!!deleteTarget}
        itemName={deleteTarget?.fileName ?? ''}
        deleting={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />
    </Box>
  )
}

export default TaskAttachments
