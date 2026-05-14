'use client'

import { useState, useRef, useCallback } from 'react'
import {
  Box,
  Typography,
  Button,
  IconButton,
  Tooltip,
  CircularProgress,
  Alert,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Card,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material'
import { useParams } from 'next/navigation'
import type { AttachmentDTO } from '@/types/equipment'
import { uploadAttachmentAction, deleteAttachmentAction } from '@/server/actions/equipmentActions'
import { useEquipmentTranslations } from '@/hooks/useEquipmentTranslations'

interface AttachmentsPanelProps {
  equipmentId: string
  initialAttachments: AttachmentDTO[]
  onAttachmentsChange?: (attachments: AttachmentDTO[]) => void
}

const AttachmentsPanel = ({ equipmentId, initialAttachments, onAttachmentsChange }: AttachmentsPanelProps) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const t = useEquipmentTranslations()

  const [attachments, setAttachments] = useState<AttachmentDTO[]>(initialAttachments)
  const [uploading, setUploading] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<AttachmentDTO | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const fileInputRef = useRef<HTMLInputElement>(null)

  const showSnackbar = useCallback((message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity })
  }, [])

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('description', file.name)

      const result = await uploadAttachmentAction(equipmentId, formData)
      if (result.success && result.data) {
        const next = [result.data!, ...attachments]
        setAttachments(next)
        onAttachmentsChange?.(next)
        showSnackbar(t?.attachments?.uploadSuccess ?? 'File uploaded successfully', 'success')
      } else {
        showSnackbar(result.error ?? t?.attachments?.uploadFailed ?? 'Upload failed', 'error')
      }
    } catch {
      showSnackbar(t?.attachments?.uploadFailed ?? 'Upload failed', 'error')
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const result = await deleteAttachmentAction(deleteTarget.id, equipmentId)
      if (result.success) {
        const next = attachments.filter(a => a.id !== deleteTarget.id)
        setAttachments(next)
        onAttachmentsChange?.(next)
        showSnackbar(t?.attachments?.deleteSuccess ?? 'Attachment deleted', 'success')
      } else {
        showSnackbar(result.error ?? t?.attachments?.deleteFailed ?? 'Delete failed', 'error')
      }
    } catch {
      showSnackbar(t?.attachments?.deleteFailed ?? 'Delete failed', 'error')
    } finally {
      setDeleting(false)
      setDeleteTarget(null)
    }
  }

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '—'
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant='subtitle1' fontWeight={700}>
          {t?.attachments?.title ?? 'Attachments'}
          <Typography component='span' variant='caption' color='text.secondary' sx={{ ml: 1 }}>
            ({attachments.length})
          </Typography>
        </Typography>
        <Button
          variant='outlined'
          size='small'
          startIcon={uploading ? <CircularProgress size={14} /> : <i className='ri-upload-2-line' />}
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600 }}
        >
          {uploading ? (t?.attachments?.uploading ?? 'Uploading...') : (t?.attachments?.upload ?? 'Upload File')}
        </Button>
        <input ref={fileInputRef} type='file' hidden onChange={handleFileSelect} />
      </Box>

      {attachments.length === 0 ? (
        <Box
          sx={{
            textAlign: 'center',
            py: 6,
            border: '2px dashed',
            borderColor: 'divider',
            borderRadius: '14px'
          }}
        >
          <i className='ri-attachment-2' style={{ fontSize: 40, opacity: 0.2 }} />
          <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>
            {t?.attachments?.noAttachments ?? 'No attachments yet'}
          </Typography>
        </Box>
      ) : (
        <Card
          elevation={0}
          sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px', overflow: 'hidden' }}
        >
          <TableContainer component={Paper} elevation={0}>
            <Table size='small'>
              <TableHead>
                <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
                  {[
                    t?.attachments?.columns?.fileName ?? 'File Name',
                    t?.attachments?.columns?.fileType ?? 'Type',
                    t?.attachments?.columns?.fileSize ?? 'Size',
                    t?.attachments?.columns?.uploadedBy ?? 'Uploaded By',
                    t?.attachments?.columns?.uploadedAt ?? 'Date',
                    t?.attachments?.columns?.actions ?? 'Actions'
                  ].map(col => (
                    <TableCell
                      key={col}
                      sx={{
                        fontWeight: 700,
                        fontSize: '0.72rem',
                        textTransform: 'uppercase',
                        letterSpacing: 0.7,
                        color: 'text.secondary',
                        py: 1.25,
                        px: 2
                      }}
                    >
                      {col}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {attachments.map(att => (
                  <TableRow key={att.id} hover sx={{ '&:last-child td': { border: 0 } }}>
                    <TableCell sx={{ py: 1.5, px: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <i className='ri-file-line' style={{ fontSize: 16, opacity: 0.6 }} />
                        <Typography variant='body2' fontWeight={600}>
                          {att.fileName}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ py: 1.5, px: 2 }}>
                      <Typography variant='caption' color='text.secondary'>
                        {att.fileType ?? '—'}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 1.5, px: 2 }}>
                      <Typography variant='caption' color='text.secondary'>
                        {formatFileSize(att.fileSize)}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 1.5, px: 2 }}>
                      <Typography variant='body2'>{att.uploadedByName ?? '—'}</Typography>
                    </TableCell>
                    <TableCell sx={{ py: 1.5, px: 2 }}>
                      <Typography variant='caption' color='text.secondary'>
                        {new Date(att.uploadedAt).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 1.5, px: 2 }}>
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <Tooltip title={isAr ? 'تحميل' : 'Download'} arrow>
                          <IconButton
                            size='small'
                            component='a'
                            href={att.fileUrl}
                            target='_blank'
                            rel='noopener noreferrer'
                            sx={{ color: 'primary.main' }}
                          >
                            <i className='ri-download-line' style={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title={t?.attachments?.delete ?? 'Delete'} arrow>
                          <IconButton size='small' sx={{ color: 'error.main' }} onClick={() => setDeleteTarget(att)}>
                            <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      {/* Delete confirmation dialog */}
      <Dialog open={!!deleteTarget} onClose={() => !deleting && setDeleteTarget(null)} maxWidth='xs' fullWidth>
        <DialogTitle fontWeight={700}>{isAr ? 'حذف المرفق' : 'Delete Attachment'}</DialogTitle>
        <DialogContent>
          <Typography variant='body2' color='text.secondary'>
            {isAr
              ? `هل أنت متأكد من حذف "${deleteTarget?.fileName}"؟ لا يمكن التراجع عن هذا الإجراء.`
              : `Are you sure you want to delete "${deleteTarget?.fileName}"? This action cannot be undone.`}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={() => setDeleteTarget(null)} disabled={deleting} color='inherit'>
            {t?.common?.cancel ?? 'Cancel'}
          </Button>
          <Button
            onClick={handleDelete}
            variant='contained'
            color='error'
            disabled={deleting}
            startIcon={deleting ? <CircularProgress size={16} color='inherit' /> : <i className='ri-delete-bin-line' />}
          >
            {deleting ? (t?.attachments?.deleting ?? 'Deleting...') : (t?.attachments?.delete ?? 'Delete')}
          </Button>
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
    </Box>
  )
}

export default AttachmentsPanel
