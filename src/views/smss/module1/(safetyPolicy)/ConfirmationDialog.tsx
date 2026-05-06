import { useState } from 'react'

import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'

import { CircularProgress } from '@mui/material'

import { toast } from 'react-toastify'

import safetyPolicyService from '@/services/(companyDataModule)/safetyPolicyServices'
import { useDictionary } from '@/contexts/DictionaryContext'

export const ConfirmationDialog = ({ open, setOpen, id, type, action, title, refetch }: any) => {
  const [loading, setLoading] = useState(false)
  const dictionary = useDictionary().module_1.safetyPolicy
  const shared = useDictionary().shared

  const handleClose = () => {
    setOpen(false)
  }

  const handleConfirm = async () => {
    setLoading(true)

    try {
      if (type === 'delete') {
        await safetyPolicyService.deletePolicy(id)
      } else if (type === 'patch') {
        if (action === 'activate') await safetyPolicyService.activatePolicy(id)
        if (action === 'archive') await safetyPolicyService.archivePolicy(id)
      }

      await refetch() // تحديث الجدول بعد العملية
      handleClose()
      toast.success(shared.messages.success)
    } catch (error: any) {
      console.error('Action failed', error)
      toast.error(shared.messages.error + ': ' + (error.response?.data?.message || error.message))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} maxWidth='sm' fullWidth onClose={handleClose}>
      <DialogTitle>{title || dictionary.confirmation.title}</DialogTitle>

      <DialogContent className='pt-4'>{dictionary.confirmation.message}</DialogContent>

      <DialogActions>
        <Button onClick={handleClose}>{dictionary.confirmation.cancel}</Button>

        <Button
          onClick={handleConfirm}
          variant='contained'
          color={type === 'delete' ? 'error' : 'primary'}
          disabled={loading}
          startIcon={loading && <CircularProgress size={20} color='inherit' />}
        >
          {loading ? dictionary.confirmation.processing : dictionary.confirmation.confirm}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
