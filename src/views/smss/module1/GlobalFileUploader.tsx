'use client'

import { useState, useMemo, useEffect } from 'react'

import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import Chip from '@mui/material/Chip'
import { useDropzone, type Accept } from 'react-dropzone'

import { useDictionary } from '@/contexts/DictionaryContext'
import { ShowAttachmentDialog } from './ShowAttachmentsDialog'

export type FileType = 'image' | 'pdf' | 'excel' | 'all'

// أيقونة الملف بناءً على نوعه
export const getFileIcon = (f: any) => {
  let name = ''
  let type = ''

  if (f instanceof File) {
    name = f.name
    type = f.type
  } else if (typeof f === 'string') {
    name = f
    type = ''
  } else if (f && typeof f === 'object') {
    name = f.fileName || f.name || ''
    type = f.contentType || ''
  }

  const safeName = name.toLowerCase()
  const safeType = type.toLowerCase()

  if (safeType.includes('pdf') || safeName.endsWith('.pdf')) {
    return 'ri-file-pdf-line text-error'
  }

  if (
    safeType.includes('excel') ||
    safeType.includes('spreadsheetml') ||
    safeName.endsWith('.xlsx') ||
    safeName.endsWith('.xls')
  ) {
    return 'ri-file-excel-line text-success'
  }

  if (safeType.startsWith('image/') || safeName.match(/\.(jpeg|jpg|gif|png|webp|svg)$/)) {
    return 'ri-image-line text-primary'
  }

  if (safeType.startsWith('video/') || safeName.match(/\.(mp4|webm|mov|avi)$/)) {
    return 'ri-video-line text-secondary'
  }

  if (
    safeType.includes('word') ||
    safeType.includes('wordprocessingml') ||
    safeName.endsWith('.doc') ||
    safeName.endsWith('.docx')
  ) {
    return 'ri-file-word-line text-primary'
  }

  if (
    safeType.includes('zip') ||
    safeType.includes('rar') ||
    safeType.includes('7z') ||
    safeType.includes('compressed') ||
    safeName.match(/\.(zip|rar|7z|tar|gz)$/)
  ) {
    return 'ri-file-zip-line text-warning'
  }

  return 'ri-file-line'
}

type Props = {
  value?: File[] | File | string | string[] | null
  onChange?: (files: (File | string)[] | File | string | null) => void
  error?: string
  label?: string
  acceptType?: FileType
  multiple?: boolean
  disabled?: boolean
}

const GlobalFileUploader = ({
  value,
  onChange,
  error,
  label = 'Upload File',
  acceptType = 'image',
  multiple = false,
  disabled = false
}: Props) => {
  const dictionary = useDictionary()

  const [isAttachmentDialogOpen, setIsAttachmentDialogOpen] = useState(false)
  const [selectedAttachments, setSelectedAttachments] = useState<any>(null)

  const handleFileClick = (file: File | string) => {
    if (file instanceof File) {
      const url = URL.createObjectURL(file)

      window.open(url, '_blank')
      setTimeout(() => URL.revokeObjectURL(url), 10000)
    } else {
      setSelectedAttachments([file])
      setIsAttachmentDialogOpen(true)
    }
  }

  const initialFiles = useMemo(() => {
    if (!value) return []

    return Array.isArray(value) ? value : [value]
  }, [value])

  const [files, setFiles] = useState<(File | string)[]>(initialFiles)

  useEffect(() => {
    setFiles(initialFiles)

    //console.log(initialFiles)
  }, [initialFiles])

  const acceptedFormats = useMemo((): Accept | undefined => {
    if (acceptType === 'all') return undefined

    const formats: Accept = {}

    if (acceptType === 'image') {
      formats['image/*'] = ['.png', '.jpg', '.jpeg', '.gif', '.webp']
    }

    if (acceptType === 'pdf') {
      formats['application/pdf'] = ['.pdf']
    }

    if (acceptType === 'excel') {
      formats['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'] = ['.xlsx']
      formats['application/vnd.ms-excel'] = ['.xls']
    }

    return formats
  }, [acceptType])

  const { getRootProps, getInputProps, open } = useDropzone({
    multiple: multiple,
    noClick: true,
    disabled: disabled,
    accept: acceptedFormats,
    onDrop: (acceptedFiles: File[]) => {
      if (!acceptedFiles.length) return

      if (multiple) {
        const newFiles: (File | string)[] = [...files, ...acceptedFiles]

        setFiles(newFiles)
        onChange?.(newFiles)
      } else {
        const singleFile = acceptedFiles[0]

        setFiles([singleFile])
        onChange?.(singleFile)
      }
    }
  })

  // حذف ملف معين
  const removeFile = (index: number) => {
    const updatedFiles = files.filter((_, i) => i !== index)

    setFiles(updatedFiles)
    onChange?.(updatedFiles.length ? updatedFiles : null)
  }

  const handleFileClick2 = (file: File | string) => {
    const url = typeof file === 'string' ? file : URL.createObjectURL(file)

    window.open(url, '_blank')

    if (file instanceof File) {
      setTimeout(() => {
        URL.revokeObjectURL(url)
      }, 10000)
    }
  }

  return (
    <Box {...getRootProps()} sx={{ width: '100%' }}>
      <input {...getInputProps()} />

      <TextField
        fullWidth
        label={label}
        placeholder={dictionary['shared']?.clickToUpload || 'اضغط للرفع'}
        value={
          files.length === 1
            ? files[0] instanceof File
              ? files[0].name
              : files[0].split('/').pop()
            : files.length > 1
              ? `${files.length} files selected`
              : ''
        }
        slotProps={{
          input: {
            readOnly: true,
            startAdornment: (
              <InputAdornment position='start' sx={{ marginTop: '0 !important', alignSelf: 'center' }}>
                <i
                  className={files.length === 1 ? getFileIcon(files[0]) : 'ri-upload-2-line'}
                  style={{ fontSize: '1.2rem' }}
                />
              </InputAdornment>
            )
          }
        }}
        onClick={!disabled ? open : undefined}
        disabled={disabled}
        error={!!error}
        helperText={error}
        sx={{
          '& .MuiInputBase-root': { cursor: 'pointer' },
          '& .MuiInputBase-input': { cursor: 'pointer' }
        }}
      />

      {/* قائمة الملفات المرفوعة (Chips) */}
      {files.length > 0 && (
        <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 1, cursor: 'pointer' }}>
          {files.map((f, index) => {
            const fileName = f instanceof File ? f.name : f.split('/').pop()

            return (
              <Chip
                key={index}
                label={fileName}
                onDelete={disabled ? undefined : () => removeFile(index)}
                onClick={(e: any) => {
                  e.stopPropagation()
                  handleFileClick(f)
                }}
                variant='outlined'
                size='small'
                icon={<i className={getFileIcon(f)} />}
              />
            )
          })}
        </Box>
      )}

      {/* معاينة الصور المرفوعة */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', cursor: 'pointer', gap: 2, mt: files.length > 0 ? 2 : 0 }}>
        {files.map((f, index) => {
          const isFile = f instanceof File

          const isImage = isFile
            ? f.type.startsWith('image/')
            : typeof f === 'string' && (f as string).match(/\.(jpeg|jpg|gif|png|webp|svg)(\?.*)?$/i) !== null

          if (!isImage) return null

          const imageUrl = isFile ? URL.createObjectURL(f) : (f as unknown as string)

          return (
            <Box
              key={index}
              sx={{
                position: 'relative',
                padding: '4px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                border: '1px solid var(--mui-palette-divider)',
                borderRadius: '8px',
                animation: 'fadeIn 0.3s ease-in-out'
              }}
            >
              <img
                alt='preview'
                src={imageUrl}
                style={{ height: 80, width: 80, objectFit: 'cover', borderRadius: '6px' }}
                onLoad={() => {
                  if (isFile) URL.revokeObjectURL(imageUrl)
                }}
              />
            </Box>
          )
        })}
      </Box>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>

      <ShowAttachmentDialog
        open={isAttachmentDialogOpen}
        setOpen={setIsAttachmentDialogOpen}
        attachments={selectedAttachments}
      />
    </Box>
  )
}

export default GlobalFileUploader
