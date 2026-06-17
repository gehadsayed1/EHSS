'use client'

import { useState, useCallback } from 'react'
import { Box, Alert, Snackbar } from '@mui/material'
import type { AttachmentDTO } from '@/types/equipment'
import { uploadAttachmentAction, deleteAttachmentAction } from '@/server/actions/equipmentActions'
import { useEquipmentTranslations } from '@/hooks/useEquipmentTranslations'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

import AttachmentUploader from '../../../module6/components/AttachmentUploader'
import AttachmentList from '../../../module6/components/AttachmentList'
import { resolveFileUrl, type Attachment } from '@/services/attachmentService'

interface AttachmentsPanelProps {
  equipmentId: string
  initialAttachments: AttachmentDTO[]
  onAttachmentsChange?: (attachments: AttachmentDTO[]) => void
}

const toAttachment = (dto: AttachmentDTO): Attachment => ({
  id: dto.id,
  sourceType: 'Equipment',
  sourceId: dto.equipmentId,
  fileName: dto.fileName,
  fileUrl: resolveFileUrl(dto.fileUrl),
  fileType: dto.fileType ?? '',
  fileSize: dto.fileSize ?? 0,
  description: dto.description ?? '',
  descriptionAr: '',
  uploadedById: dto.uploadedById ?? '',
  uploadedByName: dto.uploadedByName ?? '',
  uploadedAt: dto.uploadedAt
})

const AttachmentsPanel = ({ equipmentId, initialAttachments, onAttachmentsChange }: AttachmentsPanelProps) => {
  const t = useEquipmentTranslations()

  const [attachments, setAttachments] = useState<AttachmentDTO[]>(initialAttachments)
  const [uploading, setUploading] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Attachment | null>(null)
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const showSnackbar = useCallback((message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity })
  }, [])

  const displayAttachments = attachments.map(toAttachment)

  const handleUpload = async (file: File, description: string, _descriptionAr: string) => {
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('description', description)
      const result = await uploadAttachmentAction(equipmentId, formData)
      if (result.success && result.data) {
        const uploaded: AttachmentDTO = {
          ...result.data,
          fileUrl: resolveFileUrl(result.data.fileUrl)
        }
        const next = [uploaded, ...attachments]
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
    }
  }

  const handleDeleteConfirm = async () => {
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

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <PermissionGate permission={PERMISSIONS.EQUIPMENT.EDIT}>
        <AttachmentUploader uploading={uploading} onUpload={handleUpload} />
      </PermissionGate>

      <AttachmentList
        attachments={displayAttachments}
        loading={false}
        deleting={deleting}
        deleteTarget={deleteTarget}
        onDelete={setDeleteTarget}
        onDeleteConfirm={handleDeleteConfirm}
        onDeleteCancel={() => setDeleteTarget(null)}
      />

      <Snackbar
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
      </Snackbar>
    </Box>
  )
}

export default AttachmentsPanel
