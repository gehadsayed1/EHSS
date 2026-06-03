'use client'

import { useState } from 'react'

import {
  Box, Typography, Button, IconButton, Tooltip, Grid, CircularProgress, Alert, Card
} from '@mui/material'

import { useObservationTranslations } from '@/hooks/useObservationTranslations'
import { uploadAttachmentAction, deleteAttachmentAction } from '@/server/actions/observationActions'
import type { AttachmentDTO } from '@/server/queries/observationQueries'

interface Props {
  observationId: string
  initialAttachments?: AttachmentDTO[]
}

const ObservationAttachments = ({ observationId, initialAttachments = [] }: Props) => {
  const t = useObservationTranslations()
  const attT = t?.detail?.attachments

  const [attachments, setAttachments] = useState<AttachmentDTO[]>(initialAttachments)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]

    if (!file) return
    setUploading(true)
    setError(null)

    try {
      const formData = new FormData()

      formData.append('file', file)
      const result = await uploadAttachmentAction(observationId, formData)

      if (result.success) {
        setAttachments(prev => [...prev, {
          id: result.data?.id ?? '',
          fileName: result.data?.fileName ?? file.name,
          filePath: '',
          contentType: file.type,
          fileSize: file.size,
          uploadedById: '',
          uploadedByName: '',
          createdAt: new Date().toISOString()
        }])
      } else {
        setError(result.error ?? 'Upload failed')
      }
    } catch {
      setError('Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (attachmentId: string) => {
    try {
      const result = await deleteAttachmentAction(observationId, attachmentId)

      if (result.success) {
        setAttachments(prev => prev.filter(a => a.id !== attachmentId))
      } else {
        setError(result.error ?? (attT?.deleteFailed ?? 'Failed to delete attachment'))
      }
    } catch {
      setError(attT?.deleteFailed ?? 'Failed to delete attachment')
    }
  }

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
        <Button
          component='label'
          variant='outlined'
          size='small'
          startIcon={uploading ? <CircularProgress size={14} /> : <i className='ri-upload-line' />}
          disabled={uploading}
          sx={{ borderRadius: '10px', fontWeight: 600, textTransform: 'none' }}
        >
          {uploading ? 'Uploading...' : (attT?.upload ?? 'Upload File')}
          <input type='file' hidden onChange={handleUpload} accept='image/*,.pdf,.doc,.docx,.mp4,.avi' />
        </Button>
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
        <Grid container spacing={2}>
          {attachments.map(att => (
            <Grid key={att.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card elevation={0} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, overflow: 'hidden' }}>
                  <i className='ri-file-line' style={{ fontSize: 20, opacity: 0.5, flexShrink: 0 }} />
                  <Typography variant='body2' fontWeight={600} noWrap sx={{ maxWidth: 180 }}>
                    {att.fileName}
                  </Typography>
                </Box>
                <Tooltip title='Delete' arrow>
                  <IconButton size='small' color='error' onClick={() => handleDelete(att.id)}>
                    <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  )
}

export default ObservationAttachments
