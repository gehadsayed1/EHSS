'use client'

/**
 * AttachmentUploader
 *
 * Shared file upload component for Hazard and Control attachments.
 *
 * Features:
 * - Drag-and-drop + click-to-browse file selection
 * - Client-side validation: file type + size (50 MB max)
 * - Description (EN) and Description (AR) fields
 * - Upload progress indicator
 * - Clear error messages via i18n
 *
 * Follows existing Risk module patterns:
 * - MUI components only
 * - useRiskTranslations for i18n
 * - Custom inline validation (no react-hook-form)
 * - fieldSx styling pattern from ControlModal
 */

import { useRef, useState, useCallback } from 'react'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Alert from '@mui/material/Alert'
import LinearProgress from '@mui/material/LinearProgress'
import Chip from '@mui/material/Chip'

import {
  validateAttachmentFile,
  formatFileSize,
  getFileIcon,
  ALLOWED_EXTENSIONS,
  MAX_FILE_SIZE_BYTES
} from '@/services/attachmentService'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

// ─── Shared field style (matches ControlModal pattern) ────────────────────────
const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '14px',
    transition: 'box-shadow 0.2s, border-color 0.2s',
    '& fieldset': { borderColor: 'divider', borderWidth: '1.5px' },
    '&:hover fieldset': { borderColor: 'primary.light' },
    '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' },
    '&.Mui-focused': { boxShadow: '0 0 0 3px rgba(var(--mui-palette-primary-mainChannel) / 0.12)' }
  },
  '& .MuiInputLabel-root.Mui-focused': { color: 'primary.main' },
  '& .MuiInputLabel-root': { fontSize: '0.875rem' },
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem' }
}

type Props = {
  uploading: boolean
  uploadProgress?: number
  onUpload: (file: File, description: string, descriptionAr: string) => Promise<void>
}

const AttachmentUploader = ({ uploading, uploadProgress, onUpload }: Props) => {
  const t = useRiskTranslations()
  const at = t?.attachments
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [description, setDescription] = useState('')
  const [descriptionAr, setDescriptionAr] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)
  const [isDragOver, setIsDragOver] = useState(false)

  const handleFileSelect = useCallback(
    (file: File) => {
      const error = validateAttachmentFile(file)

      if (error === 'fileTooLarge') {
        const maxMb = MAX_FILE_SIZE_BYTES / (1024 * 1024)

        setValidationError(
          (at?.validation?.fileTooLarge ?? 'File exceeds the maximum size of {max} MB.').replace('{max}', String(maxMb))
        )
        setSelectedFile(null)
        
return
      }

      if (error === 'fileTypeNotAllowed') {
        setValidationError(
          (at?.validation?.fileTypeNotAllowed ?? 'File type not allowed. Allowed: {types}.').replace(
            '{types}',
            ALLOWED_EXTENSIONS.join(', ')
          )
        )
        setSelectedFile(null)
        
return
      }

      setValidationError(null)
      setSelectedFile(file)
    },
    [at]
  )

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]

    if (file) handleFileSelect(file)

    // Reset input so the same file can be re-selected after clearing
    e.target.value = ''
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragOver(false)
    const file = e.dataTransfer.files?.[0]

    if (file) handleFileSelect(file)
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = () => setIsDragOver(false)

  const handleClearFile = () => {
    setSelectedFile(null)
    setValidationError(null)
  }

  const handleSubmit = async () => {
    if (!selectedFile) return
    await onUpload(selectedFile, description, descriptionAr)

    // Reset form on success (parent controls uploading state)
    setSelectedFile(null)
    setDescription('')
    setDescriptionAr('')
    setValidationError(null)
  }

  const fileIcon = selectedFile ? getFileIcon(selectedFile.name) : 'ri-upload-cloud-line'

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Validation error */}
      {validationError && (
        <Alert severity='error' onClose={() => setValidationError(null)} sx={{ borderRadius: 2 }}>
          {validationError}
        </Alert>
      )}

      {/* Drop zone */}
      {!selectedFile ? (
        <Box
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
          sx={{
            border: '2px dashed',
            borderColor: isDragOver ? 'primary.main' : 'divider',
            borderRadius: 2,
            p: 4,
            textAlign: 'center',
            cursor: 'pointer',
            bgcolor: isDragOver ? 'rgba(var(--mui-palette-primary-mainChannel) / 0.06)' : 'action.hover',
            transition: 'border-color 0.2s, background-color 0.2s',
            '&:hover': {
              borderColor: 'primary.light',
              bgcolor: 'rgba(var(--mui-palette-primary-mainChannel) / 0.04)'
            }
          }}
        >
          <Box
            sx={{
              width: 52,
              height: 52,
              borderRadius: '14px',
              bgcolor: 'primary.lighter',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 1.5
            }}
          >
            <i className='ri-upload-cloud-line' style={{ fontSize: 26, color: 'var(--mui-palette-primary-main)' }} />
          </Box>
          <Typography variant='body1' fontWeight={600} sx={{ mb: 0.5 }}>
            {at?.dropzone?.title ?? 'Drag & drop a file here, or click to browse'}
          </Typography>
          <Typography variant='caption' color='text.secondary'>
            {(at?.dropzone?.hint ?? 'Allowed: {types} · Max {max} MB')
              .replace('{types}', ALLOWED_EXTENSIONS.join(', '))
              .replace('{max}', String(MAX_FILE_SIZE_BYTES / (1024 * 1024)))}
          </Typography>
          <input
            ref={fileInputRef}
            type='file'
            accept={ALLOWED_EXTENSIONS.join(',')}
            style={{ display: 'none' }}
            onChange={handleInputChange}
          />
        </Box>
      ) : (

        /* Selected file preview */
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            p: 2,
            border: '1.5px solid',
            borderColor: 'primary.light',
            borderRadius: 2,
            bgcolor: 'rgba(var(--mui-palette-primary-mainChannel) / 0.04)'
          }}
        >
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: '10px',
              bgcolor: 'primary.lighter',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <i className={fileIcon} style={{ fontSize: 20, color: 'var(--mui-palette-primary-main)' }} />
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant='body2' fontWeight={600} noWrap>
              {selectedFile.name}
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              {formatFileSize(selectedFile.size)}
            </Typography>
          </Box>
          <Chip
            label={at?.fileSelected ?? 'File selected'}
            size='small'
            color='primary'
            variant='tonal'
            sx={{ fontWeight: 600 }}
          />
          <Button
            size='small'
            color='secondary'
            variant='outlined'
            onClick={handleClearFile}
            disabled={uploading}
            sx={{ borderRadius: '10px', minWidth: 0, px: 1.5 }}
          >
            <i className='ri-close-line' style={{ fontSize: 16 }} />
          </Button>
        </Box>
      )}

      {/* Description fields — only shown when a file is selected */}
      {selectedFile && (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
          <TextField
            fullWidth
            label={at?.fields?.description ?? 'Description (EN)'}
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder={at?.fields?.descriptionPlaceholder ?? 'Optional description…'}
            disabled={uploading}
            sx={fieldSx}
          />
          <TextField
            fullWidth
            label={at?.fields?.descriptionAr ?? 'Description (AR)'}
            value={descriptionAr}
            onChange={e => setDescriptionAr(e.target.value)}
            inputProps={{ dir: 'rtl' }}
            disabled={uploading}
            sx={fieldSx}
          />
        </Box>
      )}

      {/* Upload progress */}
      {uploading && (
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
            <Typography variant='caption' color='text.secondary'>
              {at?.uploading ?? 'Uploading…'}
            </Typography>
            {uploadProgress !== undefined && (
              <Typography variant='caption' color='text.secondary'>
                {uploadProgress}%
              </Typography>
            )}
          </Box>
          <LinearProgress
            variant={uploadProgress !== undefined ? 'determinate' : 'indeterminate'}
            value={uploadProgress}
            sx={{ borderRadius: 1 }}
          />
        </Box>
      )}

      {/* Upload button */}
      {selectedFile && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <PermissionGate permission={PERMISSIONS.RISKS.EDIT}>
            <Button
              variant='contained'
              startIcon={
                uploading ? (
                  <i className='ri-loader-4-line' style={{ animation: 'spin 1s linear infinite' }} />
                ) : (
                  <i className='ri-upload-2-line' />
                )
              }
              onClick={handleSubmit}
              disabled={uploading}
              sx={{ borderRadius: '10px' }}
            >
              {uploading ? (at?.uploading ?? 'Uploading…') : (at?.uploadButton ?? 'Upload File')}
            </Button>
          </PermissionGate>
        </Box>
      )}
    </Box>
  )
}

export default AttachmentUploader
