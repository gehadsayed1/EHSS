'use client'

import { useState, useEffect } from 'react'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  IconButton,
  CircularProgress,
  Grid,
  Paper,
  Tooltip,
  Avatar,
  Divider
} from '@mui/material'

import { toast } from 'react-hot-toast'

import { useDictionary } from '@/contexts/DictionaryContext'
import FileUploader from '@/components/ssmsComponents/FileUploader'
import {
  uploadActionAttachments,
  getActionAttachments,
  deleteActionAttachment
} from '@/services/incident/correctiveActions'

type Props = {
  open: boolean
  onClose: () => void
  actionId: string
  actionNumber: string
  locale: string
}

const ActionAttachmentsModal = ({ open, onClose, actionId, actionNumber, locale }: Props) => {
  const dictionary = useDictionary()
  const shared = (dictionary['shared'] as any) || {}

  const [attachments, setAttachments] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [filesToUpload, setFilesToUpload] = useState<File[]>([])

  const fetchAttachments = async () => {
    if (!actionId) return
    setLoading(true)

    try {
      const data = await getActionAttachments(actionId)

      setAttachments(data || [])
    } catch (error) {
      console.error('Failed to fetch CAPA attachments:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (open && actionId) {
      fetchAttachments()
      setFilesToUpload([])
    }
  }, [open, actionId])

  const handleUpload = async () => {
    if (filesToUpload.length === 0) return
    setUploading(true)

    try {
      await uploadActionAttachments(actionId, filesToUpload)
      toast.success(shared.UploadSuccess || 'Files uploaded successfully')
      setFilesToUpload([])
      fetchAttachments()
    } catch (error: any) {
      console.error('Upload failed:', error)
      toast.error(error?.response?.data?.message || shared.UploadError || 'Failed to upload files')
    } finally {
      setUploading(false)
    }
  }

  const [openDeleteConfirm, setOpenDeleteConfirm] = useState(false)
  const [attachmentToDelete, setAttachmentToDelete] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const handleDelete = (attachmentId: string) => {
    setAttachmentToDelete(attachmentId)
    setOpenDeleteConfirm(true)
  }

  const handleConfirmDelete = async () => {
    if (!attachmentToDelete || !actionId) return
    setDeleting(true)

    try {
      await deleteActionAttachment(actionId, attachmentToDelete)
      toast.success(shared.DeletedSuccessfully || 'Deleted successfully')
      setOpenDeleteConfirm(false)
      setAttachmentToDelete(null)
      fetchAttachments()
    } catch (error) {
      console.error('Delete failed:', error)
      toast.error(shared.DeleteError || 'Failed to delete')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth='md'>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: '8px',
              bgcolor: 'primary.lighterOpacity',
              color: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <i className='ri-attachment-2' style={{ fontSize: 24 }} />
          </Box>
          <Box>
            <Typography variant='h6' fontWeight={700} component='div'>
              {shared.ActionAttachments || (locale === 'ar' ? 'مرفقات الإجراء' : 'Action Attachments')}
            </Typography>
            <Typography variant='caption' color='text.disabled' fontWeight={600}>
              {shared.ActionNumber || 'Action'}: {actionNumber}
            </Typography>
          </Box>
        </Box>
        <IconButton onClick={onClose} size='small'>
          <i className='ri-close-line' />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ pt: 4 }}>
        {/* Upload Section */}
        <Box sx={{ mb: 6 }}>
          <Typography variant='subtitle2' fontWeight={700} sx={{ mb: 3 }}>
            {shared.UploadFiles || (locale === 'ar' ? 'رفع ملفات جديدة' : 'Upload New Files')}
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <FileUploader
              multiple
              value={filesToUpload}
              onChange={files => setFilesToUpload(files || [])}
              label={shared.DropFilesHere || 'Drop files here or click to upload'}
              acceptType='all'
            />
            {filesToUpload.length > 0 && (
              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  variant='contained'
                  startIcon={
                    uploading ? <CircularProgress size={18} color='inherit' /> : <i className='ri-upload-2-line' />
                  }
                  onClick={handleUpload}
                  disabled={uploading}
                >
                  {uploading
                    ? shared.Uploading || 'Uploading...'
                    : shared.StartUpload || (locale === 'ar' ? 'بدء الرفع' : 'Start Upload')}
                </Button>
              </Box>
            )}
          </Box>
        </Box>

        <Divider sx={{ my: 4, borderStyle: 'dashed' }} />

        {/* List Section */}
        <Box>
          <Typography variant='subtitle2' fontWeight={700} sx={{ mb: 4 }}>
            {shared.ExistingAttachments || (locale === 'ar' ? 'المرفقات الحالية' : 'Existing Attachments')}
          </Typography>

          {loading ? (
            <Box sx={{ py: 10, textAlign: 'center' }}>
              <CircularProgress size={30} />
            </Box>
          ) : attachments.length === 0 ? (
            <Box
              sx={{
                py: 8,
                textAlign: 'center',
                bgcolor: 'action.hover',
                borderRadius: '12px',
                border: '1px dashed',
                borderColor: 'divider'
              }}
            >
              <Typography color='text.disabled' variant='body2'>
                {shared.NoAttachmentsFound ||
                  (locale === 'ar' ? 'لا توجد مرفقات لهذا الإجراء.' : 'No attachments found for this action.')}
              </Typography>
            </Box>
          ) : (
            <Grid container spacing={4}>
              {attachments.map((att, idx) => {
                const isImage = att.contentType?.includes('image') || att.fileName?.match(/\.(jpg|jpeg|png|gif|webp)$/i)

                return (
                  <Grid size={{ xs: 12, sm: 6, md: 4 }} key={idx}>
                    <Paper
                      variant='outlined'
                      sx={{
                        p: 3,
                        borderRadius: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 3,
                        transition: 'all 0.2s',
                        '&:hover': { borderColor: 'primary.main', boxShadow: theme => theme.shadows[2] }
                      }}
                    >
                      <Avatar
                        variant='rounded'
                        src={isImage ? att.url || att.filePath : undefined}
                        sx={{ bgcolor: 'info.lighterOpacity', color: 'info.main' }}
                      >
                        {!isImage && <i className='ri-file-text-line' />}
                      </Avatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant='body2' fontWeight={600} noWrap>
                          {att.fileName}
                        </Typography>
                        <Typography variant='caption' color='text.disabled'>
                          {att.fileSize ? `${(att.fileSize / 1024).toFixed(1)} KB` : '...'}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex' }}>
                        <Tooltip title={shared.Download || 'Download'}>
                          <IconButton
                            size='small'
                            component='a'
                            href={att.url || att.filePath}
                            target='_blank'
                            download
                          >
                            <i className='ri-download-line' />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title={shared.Delete || 'Delete'}>
                          <IconButton size='small' color='error' onClick={() => handleDelete(att.id)}>
                            <i className='ri-delete-bin-line' />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </Paper>
                  </Grid>
                )
              })}
            </Grid>
          )}
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 6, py: 4, mt: 2 }}>
        <Button variant='outlined' color='secondary' onClick={onClose} sx={{ borderRadius: '8px' }}>
          {shared.Close || 'Close'}
        </Button>
      </DialogActions>

      {/* Delete Confirmation Dialog */}
      <Dialog open={openDeleteConfirm} onClose={() => setOpenDeleteConfirm(false)} maxWidth='xs' fullWidth>
        <DialogTitle>{shared.ConfirmDelete || 'Confirm Delete'}</DialogTitle>
        <DialogContent>
          <Typography>
            {locale === 'ar' ? 'هل أنت متأكد من حذف هذا المرفق؟' : 'Are you sure you want to delete this attachment?'}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteConfirm(false)}>{shared.Cancel || 'Cancel'}</Button>
          <Button onClick={handleConfirmDelete} color='error' variant='contained' disabled={deleting}>
            {deleting ? <CircularProgress size={18} color='inherit' /> : shared.Delete || 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Dialog>
  )
}

export default ActionAttachmentsModal
