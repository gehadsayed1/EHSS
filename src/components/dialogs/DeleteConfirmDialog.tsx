'use client'

import React from 'react'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  CircularProgress,
  IconButton
} from '@mui/material'

import { useDictionary } from '@/contexts/DictionaryContext'

interface DeleteConfirmDialogProps {
  open: boolean
  itemName: string
  message?: string
  maxWidth?: 'xs' | 'sm' | 'md'
  deleting: boolean
  onClose: () => void
  onConfirm: () => void
}

const DeleteConfirmDialog: React.FC<DeleteConfirmDialogProps> = ({
  open,
  itemName,
  message,
  maxWidth = 'xs',
  deleting,
  onClose,
  onConfirm
}) => {
  const dictionary = useDictionary()
  const shared = (dictionary as any)?.shared || {}

  return (
    <Dialog open={open} onClose={deleting ? undefined : onClose} maxWidth={maxWidth} fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: 1,
              bgcolor: 'error.lighter',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <i className='ri-delete-bin-line' style={{ color: 'var(--mui-palette-error-main)', fontSize: 18 }} />
          </Box>
          <Typography variant='h6' fontWeight={700}>
            {shared.deleteConfirmTitle || 'Confirm Delete'}
          </Typography>
        </Box>
        <IconButton size='small' onClick={onClose} disabled={deleting}>
          <i className='ri-close-line' />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ pt: 2 }}>
        <Typography
          variant='body1'
          sx={{ fontSize: '1rem', lineHeight: 1.8 }}
          color='text.secondary'
          dangerouslySetInnerHTML={{
            __html: (message || shared.deleteConfirmMessage || 'Are you sure you want to delete <strong>{itemName}</strong>?').replace(
              '{itemName}',
              itemName
            )
          }}
        />
      </DialogContent>
      <DialogActions sx={{ p: 3, pt: 1 }}>
        <Button onClick={onClose} disabled={deleting} color='secondary' variant='outlined'>
          {shared.Cancel || 'Cancel'}
        </Button>
        <Button
          onClick={onConfirm}
          disabled={deleting}
          color='error'
          variant='contained'
          startIcon={deleting ? <CircularProgress size={16} color='inherit' /> : <i className='ri-delete-bin-line' />}
          sx={{ minWidth: 100 }}
        >
          {deleting ? (shared.Deleting || 'Deleting...') : (shared.Delete || 'Delete')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default DeleteConfirmDialog
