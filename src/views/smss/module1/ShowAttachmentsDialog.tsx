import React from 'react'

import { Dialog, DialogTitle, DialogContent, DialogActions, Button, IconButton, Typography } from '@mui/material'

import { useDictionary } from '@/contexts/DictionaryContext'

interface AttachmentDialogProps {
  open: boolean
  setOpen: (open: boolean) => void
  attachments: string | string[] | any[] | null | undefined
}

export const ShowAttachmentDialog: React.FC<AttachmentDialogProps> = ({ open, setOpen, attachments }) => {
  const onClose = () => setOpen(false)
  const t = useDictionary().AttachmentsDialog

  const normalizeAttachments = (): string[] => {
    if (!attachments) return []

    if (Array.isArray(attachments)) {
      return attachments
        .map(att => (typeof att === 'string' ? att : att.fileUrl || att.documentUrl || att.url || ''))
        .filter(Boolean)
    }

    if (typeof attachments === 'string') return [attachments]

    return []
  }

  const fileList = normalizeAttachments()
  const baseUrl = process.env.NEXT_PUBLIC_DATABASE_URL || ''

  const getFullUrl = (url: string) => {
    if (url.startsWith('http://') || url.startsWith('https://')) return url

    return `${baseUrl.replace(/\/$/, '')}/${url.replace(/^\//, '')}`
  }

  const getFileType = (url: string) => {
    const cleanUrl = url.split('?')[0].toLowerCase()

    if (cleanUrl.match(/\.(jpeg|jpg|gif|png|webp|svg)$/)) return 'image'
    if (cleanUrl.match(/\.(pdf)$/)) return 'pdf'
    if (cleanUrl.match(/\.(mp4|webm|ogg)$/)) return 'video'

    return 'unknown'
  }

  const handlePrintPdf = (url: string) => {
    const printWindow = window.open(getFullUrl(url), '_blank')

    if (printWindow) {
      printWindow.addEventListener('load', () => {
        printWindow.print()
      })
    }
  }

  const getFileNameFromUrl = (url: string): string => {
    if (!url) return 'file'

    const fullFileName = url.split('/').pop() || 'file'

    const decodedName = decodeURIComponent(fullFileName)

    const cleanName = decodedName.replace(
      /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}_/,
      ''
    )

    const lastDotIndex = cleanName.lastIndexOf('.')

    return lastDotIndex > 0 ? cleanName.substring(0, lastDotIndex) : cleanName
  }

  const handleDownloadFile = async (fileUrl: string) => {
    const dynamicFileName = getFileNameFromUrl(fileUrl)

    const baseUrl = process.env.NEXT_PUBLIC_DATABASE_URL || ''
    const isAbsoluteUrl = fileUrl.startsWith('http://') || fileUrl.startsWith('https://')

    const fullUrl = isAbsoluteUrl ? fileUrl : `${baseUrl.replace(/\/$/, '')}/${fileUrl.replace(/^\//, '')}`

    try {
      const response = await fetch(fullUrl)
      const blob = await response.blob()
      const link = document.createElement('a')

      link.href = window.URL.createObjectURL(blob)
      link.download = dynamicFileName
      link.click()

      window.URL.revokeObjectURL(link.href)
    } catch (error) {
      const link = document.createElement('a')

      link.href = fullUrl
      link.target = '_blank'
      link.download = dynamicFileName
      link.click()
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth scroll='paper'>
      <DialogTitle className='flex justify-between items-center'>
        <Typography sx={{ fontSize: '18px' }}>
          {t.title} ({fileList.length})
        </Typography>
      </DialogTitle>

      <DialogContent dividers className='flex flex-col gap-6 items-center'>
        {fileList.length === 0 ? (
          <Typography className='text-gray-400'>{t.noFiles} </Typography>
        ) : (
          fileList.map((file, idx) => {
            const fullUrl = getFullUrl(file)
            const fileType = getFileType(file)

            return (
              <div
                key={idx}
                className='w-full border rounded-lg p-4 bg-gray-50 flex flex-col gap-3 items-center relative'
              >
                <div className='w-full flex items-center justify-between gap-2 mb-1'>
                  <Typography variant='caption' className='text-gray-500 font-medium whitespace-nowrap'>
                    {t.fileNumber} {idx + 1}
                  </Typography>

                  {/* <Typography
                    variant='caption'
                    className='text-gray-400 truncate max-w-[70%]'
                    title={getFileNameFromUrl(file)}
                  >
                    {getFileNameFromUrl(file)}
                  </Typography> */}
                  {fileType === 'pdf' && (
                    <Button
                      variant='contained'
                      color='secondary'
                      size='small'
                      onClick={() => handleDownloadFile(file)}
                      className='mb-2'
                      sx={{ borderRadius: '50px' }}
                    >
                      🖨️ {t.printPdf}
                    </Button>
                  )}
                </div>

                {/* عرض الصور */}
                {fileType === 'image' && (
                  <img src={fullUrl} alt={`Attachment ${idx}`} className='max-h-[520px] object-contain rounded' />
                )}

                {fileType === 'pdf' && (
                  <div className='w-full flex flex-col gap-2 items-center'>
                    <iframe src={`${fullUrl}#toolbar=0`} className='w-full h-[500px] border-0 rounded' />
                  </div>
                )}

                {fileType === 'video' && <video src={fullUrl} controls className='max-h-[400px] w-full rounded' />}

                {fileType === 'unknown' && (
                  <Button variant='outlined' href={fullUrl} target='_blank' rel='noreferrer'>
                    {t.downloadOrOpen}
                  </Button>
                )}
              </div>
            )
          })
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} variant='contained' color='secondary' sx={{ marginTop: '16px' }}>
          {t.close}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
