'use client'

import { useCallback, useEffect, useState } from 'react'

import { useParams } from 'next/navigation'

import {
  Box,
  Button,
  Typography,
  IconButton,
  CircularProgress,
  TextField,
  Paper,
  Stack,
  Tooltip
} from '@mui/material'
import { toast } from 'react-hot-toast'

import DeleteConfirmDialog from '@/components/dialogs/DeleteConfirmDialog'
import Link from '@/components/Link'
import { useDictionary } from '@/contexts/DictionaryContext'
import {
  listSessionAttachments,
  uploadSessionAttachment,
  deleteSessionAttachment,
  downloadSessionAttachmentUrl
} from '@/services/training/attachments'
import type { SessionAttachment } from '@/types/training'
import axiosInstance from '@/libs/axios'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

export type SessionAttachmentsViewProps = {
  sessionId?: string
  onEmbeddedClose?: () => void
}

const SessionAttachmentsView = ({ sessionId: sessionIdProp, onEmbeddedClose }: SessionAttachmentsViewProps = {}) => {
  const params = useParams()
  const locale = params.lang as string
  const sessionId = sessionIdProp ?? (params.id as string)
  const dictionary = useDictionary()
  const t = (dictionary as any)?.training?.sessions || {}
  const shared = (dictionary as any)?.shared || {}

  const [items, setItems] = useState<SessionAttachment[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [uploadDescription, setUploadDescription] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    if (!sessionId) return

    try {
      setLoading(true)
      const data = await listSessionAttachments(sessionId)
      setItems(data)
    } catch (error) {
      console.error(error)
      toast.error(t.loadFailed || 'Failed to load attachments')
    } finally {
      setLoading(false)
    }
  }, [sessionId, t.loadFailed])

  useEffect(() => {
    load()
  }, [load])

  const formatUploaded = (raw?: string) => {
    if (!raw) return '—'
    try {
      const d = new Date(raw)
      if (Number.isNaN(d.getTime())) return raw

      return d.toLocaleString(locale === 'ar' ? 'ar-EG' : undefined, {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    } catch {
      return raw
    }
  }

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    try {
      setUploading(true)
      await uploadSessionAttachment(sessionId, file, uploadDescription)
      setUploadDescription('')
      toast.success(shared.messages?.success || 'Uploaded')
      await load()
    } catch (error) {
      console.error(error)
      toast.error(shared.messages?.error || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    try {
      setDeleting(true)
      await deleteSessionAttachment(deleteTarget.id)
      toast.success(shared.messages?.success || 'Deleted')
      setDeleteTarget(null)
      await load()
    } catch (error) {
      console.error(error)
      toast.error(shared.messages?.error || 'Delete failed')
    } finally {
      setDeleting(false)
    }
  }

  const onDownload = async (attachment: SessionAttachment) => {
    try {
      const path = downloadSessionAttachmentUrl(attachment.id)
      const { data } = await axiosInstance.get(path, { responseType: 'blob' })
      const url = window.URL.createObjectURL(data)
      const a = document.createElement('a')
      a.href = url
      a.download = attachment.fileName || attachment.name || 'download'
      a.click()
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error(error)
      toast.error(shared.messages?.error || 'Download failed')
    }
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {!onEmbeddedClose ? (
        <Button
          component={Link}
          href={`/${locale}/training/sessions/${sessionId}`}
          variant='text'
          startIcon={<i className='ri-arrow-left-line' />}
          sx={{ alignSelf: 'flex-start', fontWeight: 600 }}
        >
          {t.backToSession || 'Back to session'}
        </Button>
      ) : null}
      {!onEmbeddedClose ? (
        <Typography variant='h5' fontWeight={800}>
          {t.attachments || 'Attachments'}
        </Typography>
      ) : null}

      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 1.5,
          py: onEmbeddedClose ? 1.5 : 0,
          mt: onEmbeddedClose ? 0 : 0,
          borderBottom: onEmbeddedClose ? '1px solid' : 'none',
          borderColor: 'divider'
        }}
      >
        <TextField
          size='small'
          fullWidth
          value={uploadDescription}
          onChange={e => setUploadDescription(e.target.value)}
          disabled={uploading}
          label={t.attachmentDescription || (locale === 'ar' ? 'الوصف' : 'Description')}
          placeholder={t.attachmentDescriptionPlaceholder || (locale === 'ar' ? 'وصف اختياري للملف' : 'Optional short description for this file')}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: 0 }, maxWidth: 560 }}
        />
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2 }}>
          <PermissionGate permission={PERMISSIONS.TRAINING_SESSIONS.EDIT}>
            <Button
              variant='contained'
              component='label'
              disabled={uploading}
              sx={{ borderRadius: 0 }}
              startIcon={
                uploading ? <CircularProgress size={18} color='inherit' /> : <i className='ri-upload-cloud-2-line' />
              }
            >
              {t.uploadFile || 'Upload file'}
              <input type='file' hidden onChange={onFile} />
            </Button>
          </PermissionGate>
          <Typography variant='caption' color='text.secondary'>
            {locale === 'ar' ? 'يمكنك رفع مستندات أو ملفات مرتبطة بهذه الدورة.' : 'Upload documents or files linked to this session.'}
          </Typography>
        </Box>
      </Box>

      {items.length === 0 ? (
        <Typography color='text.secondary' sx={{ py: 1 }}>
          {t.noAttachments || 'No attachments yet.'}
        </Typography>
      ) : (
        <Stack spacing={1.5} sx={{ mt: 0.5 }}>
          {items.map(a => {
            const name = a.fileName || a.name || a.id
            const uploadedLabel = formatUploaded(a.uploadedAt || a.createdAt)
            const desc = a.description?.trim()

            return (
              <Paper
                key={a.id}
                variant='outlined'
                sx={{
                  borderRadius: 0,
                  overflow: 'hidden',
                  borderColor: 'divider',
                  transition: 'box-shadow 0.2s ease',
                  '&:hover': { boxShadow: theme => theme.shadows[2] }
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    alignItems: { xs: 'stretch', sm: 'center' },
                    gap: 2,
                    p: 2
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, flex: 1, minWidth: 0 }}>
                    <Box
                      sx={{
                        width: 44,
                        height: 44,
                        flexShrink: 0,
                        borderRadius: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        bgcolor: 'action.hover',
                        color: 'primary.main'
                      }}
                    >
                      <i className='ri-attachment-2' style={{ fontSize: 22 }} aria-hidden />
                    </Box>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography variant='subtitle1' fontWeight={700} sx={{ wordBreak: 'break-word', lineHeight: 1.35 }}>
                        {name}
                      </Typography>
                      <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mt: 0.5 }}>
                        {locale === 'ar' ? 'تاريخ الرفع: ' : 'Uploaded: '}
                        <Box component='span' sx={{ fontWeight: 600, color: 'text.primary' }}>
                          {uploadedLabel}
                        </Box>
                      </Typography>
                      {desc ? (
                        <Typography
                          variant='body2'
                          color='text.secondary'
                          sx={{ mt: 1, wordBreak: 'break-word', lineHeight: 1.5 }}
                        >
                          <Box component='span' sx={{ fontWeight: 600, color: 'text.primary', mr: 0.5 }}>
                            {t.attachmentDescription || (locale === 'ar' ? 'الوصف' : 'Description')}:
                          </Box>
                          {desc}
                        </Typography>
                      ) : null}
                    </Box>
                  </Box>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: { xs: 'flex-end', sm: 'flex-end' },
                      gap: 0.5,
                      flexShrink: 0,
                      pt: { xs: 0.5, sm: 0 },
                      borderTop: { xs: '1px solid', sm: 'none' },
                      borderColor: 'divider'
                    }}
                  >
                    <PermissionGate permission={PERMISSIONS.TRAINING_SESSIONS.VIEW}>
                      <Tooltip title={locale === 'ar' ? 'تنزيل' : 'Download'}>
                        <IconButton size='small' onClick={() => onDownload(a)} aria-label='download' color='primary' sx={{ borderRadius: 0 }}>
                          <i className='ri-download-line' />
                        </IconButton>
                      </Tooltip>
                    </PermissionGate>
                    <PermissionGate permission={PERMISSIONS.TRAINING_SESSIONS.EDIT}>
                      <Tooltip title={locale === 'ar' ? 'حذف' : 'Delete'}>
                        <IconButton
                          size='small'
                          onClick={() => setDeleteTarget({ id: a.id, name })}
                          aria-label='delete'
                          color='error'
                          sx={{ borderRadius: 0 }}
                        >
                          <i className='ri-delete-bin-line' />
                        </IconButton>
                      </Tooltip>
                    </PermissionGate>
                  </Box>
                </Box>
              </Paper>
            )
          })}
        </Stack>
      )}

      <DeleteConfirmDialog
        open={!!deleteTarget}
        itemName={deleteTarget?.name ?? ''}
        message={
          t.deleteAttachmentConfirm ||
          (shared.deleteConfirmMessage as string | undefined) ||
          'Are you sure you want to delete <strong>{itemName}</strong>?'
        }
        deleting={deleting}
        onClose={() => !deleting && setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </Box>
  )
}

export default SessionAttachmentsView
