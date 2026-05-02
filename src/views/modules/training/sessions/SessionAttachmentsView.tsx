'use client'

import { useCallback, useEffect, useState } from 'react'

import { useParams } from 'next/navigation'

import { Box, Button, Typography, IconButton, CircularProgress, List, ListItem, ListItemText } from '@mui/material'
import { toast } from 'react-hot-toast'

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

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    try {
      setUploading(true)
      await uploadSessionAttachment(sessionId, file)
      toast.success(shared.messages?.success || 'Uploaded')
      await load()
    } catch (error) {
      console.error(error)
      toast.error(shared.messages?.error || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const onDelete = async (attachmentId: string) => {
    try {
      await deleteSessionAttachment(attachmentId)
      toast.success(shared.messages?.success || 'Deleted')
      await load()
    } catch (error) {
      console.error(error)
      toast.error(shared.messages?.error || 'Delete failed')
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
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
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
          alignItems: 'center',
          gap: 2,
          mt: onEmbeddedClose ? 2.5 : 0,
          pt: onEmbeddedClose ? 0.5 : 0
        }}
      >
        <Button
          variant='contained'
          component='label'
          disabled={uploading}
          startIcon={
            uploading ? <CircularProgress size={18} color='inherit' /> : <i className='ri-upload-cloud-2-line' />
          }
        >
          {t.uploadFile || 'Upload file'}
          <input type='file' hidden onChange={onFile} />
        </Button>
      </Box>

      {items.length === 0 ? (
        <Typography color='text.secondary'>{t.noAttachments || 'No attachments yet.'}</Typography>
      ) : (
        <List dense>
          {items.map(a => (
            <ListItem
              key={a.id}
              secondaryAction={
                <Box>
                  <IconButton edge='end' onClick={() => onDownload(a)} aria-label='download'>
                    <i className='ri-download-line' />
                  </IconButton>
                  <IconButton edge='end' onClick={() => onDelete(a.id)} aria-label='delete'>
                    <i className='ri-delete-bin-line' />
                  </IconButton>
                </Box>
              }
            >
              <ListItemText primary={a.fileName || a.name || a.id} secondary={a.uploadedAt || a.createdAt} />
            </ListItem>
          ))}
        </List>
      )}
    </Box>
  )
}

export default SessionAttachmentsView
