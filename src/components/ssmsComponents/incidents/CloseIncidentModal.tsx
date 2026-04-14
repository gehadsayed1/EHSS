import { useState } from 'react'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  CircularProgress
, Box } from '@mui/material'

import { toast } from 'react-hot-toast'

import { useDictionary } from '@/contexts/DictionaryContext'
import { closeIncident } from '@/services/incident'

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  incidentId: string
  incidentNumber: string
  onSuccess: () => void
}

const CloseIncidentModal = ({ open, setOpen, incidentId, incidentNumber, onSuccess }: Props) => {
  const dictionary = useDictionary()
  const shared = (dictionary['shared'] as any) || {}

  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)

  const handleClose = () => {
    if (loading) return
    setOpen(false)
    setNotes('')
  }

  const handleSubmit = async () => {
    setLoading(true)

    try {
      await closeIncident(incidentId, notes)
      toast.success(shared.CloseIncidentSuccess || 'Incident closed successfully')
      onSuccess()
      setOpen(false)
    } catch (error) {
      console.error('Failed to close incident:', error)
      toast.error(shared.Error || 'Failed to close incident')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth='sm'>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <i className='ri-lock-password-line' style={{ fontSize: 24, color: 'var(--mui-palette-error-main)' }} />
        {shared.CloseConfirmTitle || 'Close Incident Confirmation'}
      </DialogTitle>
      <DialogContent sx={{ pb: 4 }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant='body1' sx={{ mb: 2 }}>
            {shared.CloseConfirmMessage || 'Are you sure you want to close this incident?'}
          </Typography>
          <Typography variant='h6' color='primary' fontWeight={700}>
            {incidentNumber}
          </Typography>
        </Box>
        <TextField
          fullWidth
          multiline
          rows={4}
          variant='filled'
          label={shared.CloseNotes || 'Closure Notes (Optional)'}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button variant='outlined' color='secondary' onClick={handleClose} disabled={loading}>
          {shared.Cancel || 'Cancel'}
        </Button>
        <Button
          variant='contained'
          color='error'
          onClick={handleSubmit}
          disabled={loading}
          startIcon={loading ? <CircularProgress size={18} color='inherit' /> : null}
        >
          {shared.CloseIncident || 'Close Incident'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default CloseIncidentModal
