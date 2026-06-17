'use client'

/**
 * AttachmentStep
 *
 * Shared wizard step component for attachment management.
 * Used in both HazardModal and ControlModal as the final step.
 *
 * Handles:
 * - Fetching existing attachments on mount (when editing)
 * - Upload via AttachmentUploader
 * - Delete with confirmation via AttachmentList
 * - Loading / error / empty states
 * - Snackbar feedback
 *
 * Props:
 *   sourceType: 'Hazard' | 'Control'
 *   sourceId:   The hazard or control ID (null when creating — step is informational only)
 *   isEdit:     Whether we are editing an existing record
 */

import { useCallback, useEffect, useState } from 'react'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Alert from '@mui/material/Alert'
import Divider from '@mui/material/Divider'
import Chip from '@mui/material/Chip'
import MuiSnackbar from '@mui/material/Snackbar'

import type { Attachment, AttachmentSourceType } from '@/services/attachmentService'
import {
  getHazardAttachments,
  uploadHazardAttachment,
  deleteHazardAttachment,
  getControlAttachments,
  uploadControlAttachment,
  deleteControlAttachment
} from '@/services/attachmentService'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import AttachmentUploader from './AttachmentUploader'
import AttachmentList from './AttachmentList'

type Props = {
  sourceType: AttachmentSourceType

  /** The hazard or control ID. Null when creating a new record (attachments not yet possible). */
  sourceId: string | null
  isEdit: boolean
}

const AttachmentStep = ({ sourceType, sourceId, isEdit }: Props) => {
  const t = useRiskTranslations()
  const at = t?.attachments

  const [attachments, setAttachments] = useState<Attachment[]>([])
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Attachment | null>(null)

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const showSnackbar = (message: string, severity: 'success' | 'error') =>
    setSnackbar({ open: true, message, severity })

  // ── Fetch attachments ──────────────────────────────────────────────────────

  const fetchAttachments = useCallback(async () => {
    if (!sourceId) return
    setLoading(true)
    setLoadError(null)

    try {
      const data =
        sourceType === 'Hazard' ? await getHazardAttachments(sourceId) : await getControlAttachments(sourceId)

      setAttachments(data)
    } catch {
      setLoadError(at?.loadFailed ?? 'Failed to load attachments.')
    } finally {
      setLoading(false)
    }
  }, [sourceId, sourceType, at])

  useEffect(() => {
    if (isEdit && sourceId) {
      fetchAttachments()
    }
  }, [isEdit, sourceId, fetchAttachments])

  // ── Upload ─────────────────────────────────────────────────────────────────

  const handleUpload = async (file: File, description: string, descriptionAr: string) => {
    if (!sourceId) return
    setUploading(true)

    try {
      const uploaded =
        sourceType === 'Hazard'
          ? await uploadHazardAttachment(sourceId, { file, description, descriptionAr })
          : await uploadControlAttachment(sourceId, { file, description, descriptionAr })

      setAttachments(prev => [uploaded, ...prev])
      showSnackbar(at?.uploadSuccess ?? 'File uploaded successfully.', 'success')
    } catch {
      showSnackbar(at?.uploadFailed ?? 'Failed to upload file. Please try again.', 'error')
    } finally {
      setUploading(false)
    }
  }

  // ── Delete ─────────────────────────────────────────────────────────────────

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setDeleting(true)

    try {
      if (sourceType === 'Hazard') {
        await deleteHazardAttachment(deleteTarget.id)
      } else {
        await deleteControlAttachment(deleteTarget.id)
      }

      setAttachments(prev => prev.filter(a => a.id !== deleteTarget.id))
      showSnackbar(at?.deleteSuccess ?? 'Attachment deleted.', 'success')
    } catch {
      showSnackbar(at?.deleteFailed ?? 'Failed to delete attachment.', 'error')
    } finally {
      setDeleting(false)
      setDeleteTarget(null)
    }
  }

  // ── New record — attachments not yet available ─────────────────────────────

  if (!isEdit || !sourceId) {
    return (
      <Box sx={{ py: 4, textAlign: 'center' }}>
        <Box
          sx={{
            width: 64,
            height: 64,
            borderRadius: '18px',
            bgcolor: 'info.lighter',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 2
          }}
        >
          <i className='ri-attachment-line' style={{ fontSize: 32, color: 'var(--mui-palette-info-main)' }} />
        </Box>
        <Typography variant='h6' fontWeight={700} sx={{ mb: 1 }}>
          {at?.createFirstTitle ?? 'Save First to Add Attachments'}
        </Typography>
        <Typography variant='body2' color='text.secondary' sx={{ maxWidth: 400, mx: 'auto' }}>
          {at?.createFirstHint ??
            'Attachments can be added after the record is saved. Complete the other steps and submit to enable file uploads.'}
        </Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Section header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          pb: 2,
          borderBottom: '1.5px solid',
          borderColor: 'divider'
        }}
      >
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: '14px',
            background: 'linear-gradient(135deg, var(--mui-palette-primary-light), var(--mui-palette-primary-dark))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel) / 0.35)'
          }}
        >
          <i className='ri-attachment-line' style={{ fontSize: 18, color: 'white' }} />
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography variant='h6' fontWeight={700} color='text.primary' sx={{ lineHeight: 1.2 }}>
            {at?.sectionTitle ?? 'Attachments'}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.25 }}>
            {at?.sectionSubtitle ?? 'Upload supporting documents, images, or files'}
          </Typography>
        </Box>
        {attachments.length > 0 && (
          <Chip label={attachments.length} size='small' color='primary' variant='tonal' sx={{ fontWeight: 700 }} />
        )}
      </Box>

      {/* Load error */}
      {loadError && (
        <Alert severity='error' onClose={() => setLoadError(null)} sx={{ borderRadius: 2 }}>
          {loadError}
        </Alert>
      )}

      {/* Uploader */}
      <AttachmentUploader uploading={uploading} onUpload={handleUpload} />

      {/* Divider */}
      {(attachments.length > 0 || loading) && <Divider />}

      {/* Attachment list */}
      <AttachmentList
        attachments={attachments}
        loading={loading}
        deleting={deleting}
        deleteTarget={deleteTarget}
        onDelete={setDeleteTarget}
        onDeleteConfirm={handleDeleteConfirm}
        onDeleteCancel={() => setDeleteTarget(null)}
      />

      {/* Snackbar */}
      <MuiSnackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={snackbar.severity}
          variant='filled'
          onClose={() => setSnackbar(s => ({ ...s, open: false }))}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </MuiSnackbar>
    </Box>
  )
}

export default AttachmentStep
