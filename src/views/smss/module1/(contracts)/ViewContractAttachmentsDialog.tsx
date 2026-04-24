import React, { useEffect, useState } from 'react'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  ListItemIcon
} from '@mui/material'

import { licenseService } from '@/services/(companyDataModule)/licenseService'
import type { LicenseDataType } from '@/types/smss/companyDataModule/licensesTypes'
import { GlobalConfirmationDialog } from '../GlobalConfirmationDialog'
import { useDictionary } from '@/contexts/DictionaryContext'
import { getFileIcon } from '../GlobalFileUploader'
import { contractsService } from '@/services/(companyDataModule)/contractService'
import type { Contract } from '@/types/smss/companyDataModule/contractsTypes'

type Props = {
  open: boolean
  handleClose: () => void
  setOpen: (open: boolean) => void
  contractData: Contract
  locale: string
}

const ViewContractAttachmentsDialog = ({ open, setOpen, contractData, locale }: Props) => {
  const [attachments, setAttachments] = useState([])
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [selectedAttachmentId, setSelectedAttachmentId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const dictionary = useDictionary()
  const t = dictionary['module_1'].contracts

  const handleClose = () => {
    setOpen(false)
  }

  const fetchAttachments = async () => {
    setLoading(true)
    if (!contractData.id) return

    try {
      const response = await contractsService.getContractAttachments(contractData.id)

      setAttachments(response.data || [])
    } catch (error) {
      console.error('Error fetching attachments:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (open) {
      fetchAttachments()
    }
  }, [open])

  const triggerDelete = (id: string) => {
    setSelectedAttachmentId(id)
    setIsConfirmOpen(true)
  }

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth='sm'>
      <DialogTitle>
        {t.attachments.title} {contractData.contractNumber}
      </DialogTitle>

      <DialogContent dividers>
        {loading ? (
          <div className='flex justify-center p-5'>
            <CircularProgress size={24} />
          </div>
        ) : attachments.length > 0 ? (
          <List>
            {attachments.map((file: any) => {
              const isImage = file.contentType?.startsWith('image/') || file.type?.startsWith('image/')
              const isVideo = file.contentType?.startsWith('video/') || file.type?.startsWith('video/')

              const fileUrl = file.fileUrl || (file instanceof File ? URL.createObjectURL(file) : '')

              return (
                <ListItem
                  key={file.id || file.name}
                  className='border-b last:border-0'
                  secondaryAction={
                    <IconButton edge='end' className='text-error' onClick={() => triggerDelete(file.id)}>
                      <i className='ri-delete-bin-7-line' />
                    </IconButton>
                  }
                >
                  {/* 1. جزء العرض (Preview / Icon) */}
                  <ListItemIcon sx={{ minWidth: 60 }}>
                    {isImage ? (
                      <img
                        src={process.env.NEXT_PUBLIC_DATABASE_URL + fileUrl}
                        alt='preview'
                        style={{ width: 45, height: 45, borderRadius: 8, objectFit: 'cover', cursor: 'pointer' }}
                        onClick={() => window.open(process.env.NEXT_PUBLIC_DATABASE_URL + fileUrl, '_blank')}
                      />
                    ) : isVideo ? (
                      <div
                        style={{
                          position: 'relative',
                          width: 45,
                          height: 45,
                          background: '#000',
                          borderRadius: 8,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <i className='ri-video-line text-white' />
                      </div>
                    ) : (
                      <i className={`${getFileIcon(file)} text-2xl`} />
                    )}
                  </ListItemIcon>

                  {/* 2. النصوص ورابط الفتح */}
                  <ListItemText
                    primary={
                      <a
                        href={process.env.NEXT_PUBLIC_DATABASE_URL + fileUrl}
                        target='_blank'
                        rel='noopener noreferrer'
                        style={{ textDecoration: 'none', color: 'inherit', fontWeight: 500 }}
                      >
                        {file.fileName || file.name || t.attachments.file_no_name}
                        <i className='ri-external-link-line ms-1 text-xs opacity-50' />
                      </a>
                    }
                    secondary={file.uploadedAt || file.uploadDate || ''}
                  />
                </ListItem>
              )
            })}
          </List>
        ) : (
          <p className='text-center p-5 text-gray-500'>{t.attachments.no_attachments}</p>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} color='primary'>
          {t.attachments.close}
        </Button>
      </DialogActions>

      <GlobalConfirmationDialog
        open={isConfirmOpen}
        setOpen={setIsConfirmOpen}
        type='delete'
        title={t.attachments.delete_confirm_title}
        refetch={() => fetchAttachments()}
        actionService={() => contractsService.deleteContractAttachments(selectedAttachmentId!)}
      />
    </Dialog>
  )
}

export default ViewContractAttachmentsDialog
