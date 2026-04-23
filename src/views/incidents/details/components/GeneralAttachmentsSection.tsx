'use client'

import React, { useEffect, useState, useCallback } from 'react'

import {
  Box,
  Typography,
  Grid,
  TextField,
  Button,
  IconButton,
  CircularProgress,
  Divider,
  Paper,
  Tooltip,
  Avatar,
  Card,
  CardContent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TablePagination
} from '@mui/material'
import { toast } from 'react-hot-toast'

import { useDictionary } from '@/contexts/DictionaryContext'
import FileUploader from '@/components/ssmsComponents/FileUploader'
import {
  getIncidentAttachmentsPaged,
  uploadIncidentAttachment,
  deleteIncidentAttachment
} from '@/services/incident/core'
import type { IncidentAttachment } from '@/types/incidents'
import { useAppPermission } from '@/hooks/usePermissions'

type Props = {
  incidentId: string
  locale: string
}

const GeneralAttachmentsSection = ({ incidentId, locale }: Props) => {
  const dictionary = useDictionary()
  const shared = (dictionary['shared'] as any) || {}
  const isArabic = locale === 'ar'

  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [attachments, setAttachments] = useState<IncidentAttachment[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)

  const { hasPermission } = useAppPermission()
  const canEdit = hasPermission('Incidents.Edit')

  // Upload state
  const [showUploadDialog, setShowUploadDialog] = useState(false)
  const [filesToUpload, setFilesToUpload] = useState<File[]>([])
  const [description, setDescription] = useState('')
  const [uploading, setUploading] = useState(false)

  // Delete state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [attachmentToDelete, setAttachmentToDelete] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const fetchAttachments = useCallback(async () => {
    setFetching(true)

    try {
      const response = await getIncidentAttachmentsPaged({
        incidentId,
        page: page + 1,
        pageSize
      })

      setAttachments(response.items || [])
      setTotalCount(response.totalCount || 0)
    } catch (error) {
      console.error('Failed to fetch incident attachments:', error)
      toast.error(shared.ErrorLoadingAttachments || 'Failed to load attachments')
    } finally {
      setFetching(false)
    }
  }, [incidentId, page, pageSize, shared.ErrorLoadingAttachments])

  useEffect(() => {
    fetchAttachments()
  }, [fetchAttachments])

  const handlePageChange = (_: any, newPage: number) => {
    setPage(newPage)
  }

  const handlePageSizeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPageSize(parseInt(event.target.value, 10))
    setPage(0)
  }

  const handleUpload = async () => {
    if (filesToUpload.length === 0) return
    setUploading(true)

    try {
      // API currently takes one file at a time based on Discovery
      const uploadPromises = filesToUpload.map(file =>
        uploadIncidentAttachment(incidentId, file, description)
      )

      await Promise.all(uploadPromises)

      toast.success(shared.UploadSuccess || 'Files uploaded successfully')
      setShowUploadDialog(false)
      setFilesToUpload([])
      setDescription('')
      setPage(0)
      fetchAttachments()
    } catch (error) {
      console.error('Upload failed:', error)
      toast.error(shared.UploadError || 'Failed to upload files')
    } finally {
      setUploading(false)
    }
  }

  const handleDeleteClick = (id: string) => {
    setAttachmentToDelete(id)
    setDeleteDialogOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!attachmentToDelete) return
    setDeleting(true)

    try {
      await deleteIncidentAttachment(attachmentToDelete)
      toast.success(shared.DeletedSuccessfully || 'Deleted successfully')
      setDeleteDialogOpen(false)
      setAttachmentToDelete(null)
      fetchAttachments()
    } catch (error) {
      console.error('Delete failed:', error)
      toast.error(shared.DeleteError || 'Failed to delete')
    } finally {
      setDeleting(false)
    }
  }

  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({})

  const handleImageError = (id: string) => {
    setImageErrors(prev => ({ ...prev, [id]: true }))
  }

  return (
    <Box>
      {/* Header Area */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 6, flexWrap: 'wrap', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <Avatar
            variant='rounded'
            sx={{
              width: 44,
              height: 44,
              bgcolor: 'primary.lighterOpacity',
              color: 'primary.main',
              borderRadius: '8px'
            }}
          >
            <i className='ri-attachment-2 text-[24px]' />
          </Avatar>
          <Box>
            <Typography variant='h6' fontWeight={700}>
              {shared.IncidentAttachments || (isArabic ? 'مرفقات البلاغ' : 'Incident Attachments')}
            </Typography>
            <Typography variant='body2' color='text.disabled'>
              {totalCount} {shared.FilesRecorded || (isArabic ? 'ملفات مسجلة' : 'files recorded')}
            </Typography>
          </Box>
        </Box>

        {canEdit && (
          <Button
            variant='contained'
            startIcon={<i className='ri-add-line' />}
            onClick={() => setShowUploadDialog(true)}
            sx={{ borderRadius: 1, px: 6 }}
          >
            {shared.AddAttachment || (isArabic ? 'إضافة مرفق' : 'Add Attachment')}
          </Button>
        )}
      </Box>

      {/* Attachments Grid */}
      {fetching ? (
        <Box sx={{ py: 10, display: 'flex', justifyContent: 'center' }}>
          <CircularProgress />
        </Box>
      ) : attachments.length === 0 ? (
        <Box
          sx={{
            py: 12,
            textAlign: 'center',
            bgcolor: 'action.hover',
            borderRadius: '16px',
            border: '2px dashed',
            borderColor: 'divider'
          }}
        >
          <i className='ri-file-cloud-line' style={{ fontSize: 48, color: 'var(--mui-palette-text-disabled)', opacity: 0.5 }} />
          <Typography variant='body1' color='text.secondary' sx={{ mt: 3, fontWeight: 500 }}>
            {shared.NoAttachmentsFound || (isArabic ? 'لا توجد مرفقات لهذا البلاغ.' : 'No attachments found for this incident.')}
          </Typography>
        </Box>
      ) : (
        <Box>
          <Grid container spacing={6}>
            {attachments.map((att, idx) => {
              const fullUrl = att.fileUrl?.startsWith('http')
                ? att.fileUrl
                : `${(process.env.NEXT_PUBLIC_API_URL || '').replace(/\/api$/, '')}${att.fileUrl}`

              const isImage = att.fileType?.match(/(jpg|jpeg|png|gif|webp)$/i) || att.fileName?.match(/\.(jpg|jpeg|png|gif|webp)$/i)
              const isVideo = att.fileType?.match(/(mp4|webm|ogg)$/i) || att.fileName?.match(/\.(mp4|webm|ogg)$/i)
              const hasError = imageErrors[att.id]

              return (
                <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={att.id}>
                  <Card
                    variant='outlined'
                    sx={{
                      borderRadius: '16px',
                      overflow: 'hidden',
                      transition: 'all 0.3s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: theme => theme.shadows[4],
                        borderColor: 'primary.main'
                      }
                    }}
                  >
                    <Box sx={{ position: 'relative', pt: '60%', bgcolor: 'action.hover' }}>
                      {isImage && !hasError ? (
                        <Box
                          component='img'
                          src={fullUrl}
                          onError={() => handleImageError(att.id)}
                          sx={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      ) : (
                        <Box
                          sx={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: isImage || isVideo ? 'primary.main' : 'text.disabled',
                            opacity: isImage ? 0.6 : 1
                          }}
                        >
                          <Box sx={{ textAlign: 'center' }}>
                            <i className={isImage ? 'ri-image-2-line text-[40px]' : isVideo ? 'ri-video-line text-[40px]' : 'ri-file-text-line text-[40px]'} />
                          </Box>
                        </Box>
                      )}

                      <Box
                        sx={{
                          position: 'absolute',
                          top: 8,
                          right: 8,
                          display: 'flex',
                          gap: 1
                        }}
                      >
                        <Tooltip title={shared.Download || 'Download'}>
                          <IconButton
                            size='small'
                            component='a'
                            href={fullUrl}
                            target='_blank'
                            download
                            sx={{ bgcolor: 'background.paper', '&:hover': { bgcolor: 'primary.lighterOpacity' } }}
                          >
                            <i className='ri-download-line text-[16px]' />
                          </IconButton>
                        </Tooltip>
                        {canEdit && (
                          <Tooltip title={shared.Delete || 'Delete'}>
                            <IconButton
                              size='small'
                              onClick={() => handleDeleteClick(att.id)}
                              sx={{ bgcolor: 'background.paper', color: 'error.main', '&:hover': { bgcolor: 'error.lighterOpacity' } }}
                            >
                              <i className='ri-delete-bin-line text-[16px]' />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Box>
                    </Box>
                    <CardContent sx={{ p: 4 }}>
                      <Typography variant='subtitle2' fontWeight={700} noWrap sx={{ mb: 1 }}>
                        {att.fileName}
                      </Typography>
                      {att.description && (
                        <Typography variant='caption' color='text.secondary' sx={{ mb: 2, height: 32, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                          {att.description}
                        </Typography>
                      )}
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 'auto' }}>
                        <Typography variant='caption' color='text.disabled' fontWeight={600}>
                          {att.fileSize ? `${(att.fileSize / 1024).toFixed(1)} KB` : ''}
                        </Typography>
                        <Typography variant='caption' color='text.disabled'>
                          {att.uploadedAt ? new Date(att.uploadedAt).toLocaleDateString() : ''}
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              )
            })}
          </Grid>

          <TablePagination
            component='div'
            count={totalCount}
            page={page}
            onPageChange={handlePageChange}
            rowsPerPage={pageSize}
            onRowsPerPageChange={handlePageSizeChange}
            rowsPerPageOptions={[5, 10, 25]}
            labelRowsPerPage={shared.RowsPerPage || 'Rows per page'}
            sx={{ mt: 4 }}
          />
        </Box>
      )}

      {/* Upload Dialog */}
      <Dialog open={showUploadDialog} onClose={() => !uploading && setShowUploadDialog(false)} maxWidth='sm' fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant='h6' fontWeight={700} component='div'>
            {shared.UploadAttachments || (isArabic ? 'رفع المرفقات' : 'Upload Attachments')}
          </Typography>
          <IconButton onClick={() => setShowUploadDialog(false)} disabled={uploading}>
            <i className='ri-close-line' />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4, py: 2 }}>
            <FileUploader
              multiple
              value={filesToUpload}
              onChange={files => setFilesToUpload(files || [])}
              label={shared.DropFilesHere || 'Drop files here or click to upload'}
            />

            <TextField
              fullWidth
              multiline
              rows={2}
              variant='filled'
              label={shared.Description || (isArabic ? 'الوصف' : 'Description')}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={isArabic ? 'أدخل وصفاً للمرفقات...' : 'Enter description for attachments...'}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 4 }}>
          <Button color='secondary' onClick={() => setShowUploadDialog(false)} disabled={uploading}>
            {shared.Cancel || 'Cancel'}
          </Button>
          <Button
            variant='contained'
            onClick={handleUpload}
            disabled={uploading || filesToUpload.length === 0}
            startIcon={uploading ? <CircularProgress size={18} color='inherit' /> : <i className='ri-upload-cloud-line' />}
            sx={{ minWidth: 120 , marginTop:2 }}
          >
            {uploading ? (shared.Uploading || 'Uploading...') : (shared.Upload || 'Upload')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={deleteDialogOpen} onClose={() => !deleting && setDeleteDialogOpen(false)} maxWidth='xs' fullWidth>
        <DialogTitle>{shared.ConfirmDelete || 'Confirm Delete'}</DialogTitle>
        <DialogContent>
          <Typography>
            {isArabic ? 'هل أنت متأكد من حذف هذا المرفق؟ لا يمكن التراجع عن هذا الإجراء.' : 'Are you sure you want to delete this attachment? This action cannot be undone.'}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 4 }}>
          <Button onClick={() => setDeleteDialogOpen(false)} disabled={deleting}>{shared.Cancel || 'Cancel'}</Button>
          <Button
            onClick={handleConfirmDelete}
            color='error'
            variant='contained'
            disabled={deleting}
            startIcon={deleting ? <CircularProgress size={18} color='inherit' /> : <i className='ri-delete-bin-line' />}
          >
            {deleting ? (shared.Deleting || 'Deleting...') : (shared.Delete || 'Delete')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default GeneralAttachmentsSection
