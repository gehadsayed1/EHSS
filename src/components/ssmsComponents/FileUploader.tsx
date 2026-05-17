'use client'

import { useState, useMemo, useEffect } from 'react'

import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import Chip from '@mui/material/Chip'
import { useDropzone, type Accept } from 'react-dropzone'

import { useDictionary } from '@/contexts/DictionaryContext'

export type FileType = 'image' | 'pdf' | 'excel' | 'all'

type Props = {
  value?: File[] | File | null // تقبل ملف واحد أو مصفوفة
  onChange?: (files: File[] | null) => void
  error?: string
  label?: string
  acceptType?: FileType
  multiple?: boolean // خاصية جديدة لتحديد هل يقبل ملفات متعددة
  disabled?: boolean
  showPreviews?: boolean
}

const FileUploader = ({
  value,
  onChange,
  error,
  label = 'Upload File',
  acceptType = 'image',
  multiple = false,
  disabled = false,
  showPreviews = true
}: Props) => {
  const dictionary = useDictionary()

  // تحويل القيمة القادمة دائماً لمصفوفة للتعامل الموحد
  const initialFiles = useMemo(() => {
    if (!value) return []

    return Array.isArray(value) ? value : [value]
  }, [value])

  const [files, setFiles] = useState<File[]>(initialFiles)

  useEffect(() => {
    setFiles(initialFiles)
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
    onDrop: acceptedFiles => {
      if (!acceptedFiles.length) return

      if (multiple) {
        const newFiles = [...files, ...acceptedFiles]

        setFiles(newFiles)
        onChange?.(newFiles)
      } else {
        const singleFile = acceptedFiles[0]

        setFiles([singleFile])
        onChange?.(singleFile as any)
      }
    }
  })

  // حذف ملف معين
  const removeFile = (index: number) => {
    const updatedFiles = files.filter((_, i) => i !== index)

    setFiles(updatedFiles)
    onChange?.(updatedFiles.length ? updatedFiles : null)
  }

  // أيقونة الملف بناءً على نوعه
  const getFileIcon = (f: File) => {
    if (f.type.includes('pdf')) return 'ri-file-pdf-line text-error'
    if (f.type.includes('excel') || f.name.endsWith('.xlsx') || f.name.endsWith('.xls'))
      return 'ri-file-excel-line text-success'
    if (f.type.startsWith('image/')) return 'ri-image-line text-primary'
    if (f.type.startsWith('video/')) return 'ri-video-line text-secondary'
    if (
      f.type.includes('word') ||
      f.type.includes('wordprocessingml') ||
      f.name.endsWith('.doc') ||
      f.name.endsWith('.docx')
    )
      return 'ri-file-word-line text-primary'
    if (
      f.type.includes('zip') ||
      f.type.includes('rar') ||
      f.type.includes('7z') ||
      f.type.includes('tar') ||
      f.name.endsWith('.zip') ||
      f.name.endsWith('.rar') ||
      f.name.endsWith('.7z') ||
      f.name.endsWith('.tar') ||
      f.name.endsWith('.gz')
    )
      return 'ri-file-zip-line text-warning'

    return 'ri-file-line'
  }

  return (
    <Box {...getRootProps()} sx={{ width: '100%' }}>
      <input {...getInputProps()} />

      <TextField
        fullWidth
        label={label}
        placeholder={dictionary['shared']?.clickToUpload || 'اضغط للرفع'}
        value={files.length === 1 ? files[0].name : files.length > 1 ? `${files.length} files selected` : ''}
        slotProps={{
          input: {
            readOnly: true,
            startAdornment: (
              <InputAdornment
                position='start'
                sx={{
                  marginTop: '0 !important',
                  alignSelf: 'center'
                }}
              >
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
      {showPreviews && files.length > 0 && (
        <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {files.map((f, index) => (
            <Chip
              key={`${f.name}-${index}`}
              label={f.name}
              onDelete={disabled ? undefined : () => removeFile(index)}
              variant='outlined'
              size='small'
              icon={<i className={getFileIcon(f)} />}
            />
          ))}
        </Box>
      )}

      {/* معاينة الصور المرفوعة */}
      {showPreviews && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: files.length > 0 ? 2 : 0 }}>
          {files.map(
            (f, index) =>
              f.type.startsWith('image/') && (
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
                    src={URL.createObjectURL(f)}
                    style={{ height: 80, width: 80, objectFit: 'cover', borderRadius: '6px' }}
                  />
                </Box>
              )
          )}
        </Box>
      )}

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
    </Box>
  )
}

export default FileUploader
