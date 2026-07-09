import { useState, useRef } from 'react'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  CircularProgress,
  Box
} from '@mui/material'

import SignatureCanvas from 'react-signature-canvas'
import { toast } from 'react-hot-toast'

import { useDictionary } from '@/contexts/DictionaryContext'
import { closeIncident } from '@/services/incident'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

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
  const [lessonsLearned, setLessonsLearned] = useState('')
  const [loading, setLoading] = useState(false)
  const sigCanvas = useRef<SignatureCanvas>(null)

  const handleClose = () => {
    if (loading) return
    setOpen(false)
    setNotes('')
    setLessonsLearned('')
    sigCanvas.current?.clear()
  }

  const handleClearSignature = () => {
    sigCanvas.current?.clear()
  }

  const handleSubmit = async () => {
    if (!lessonsLearned.trim()) {
      toast.error(shared.LessonsLearnedRequired || 'Lessons learned is required')
      
return
    }

    if (!sigCanvas.current || sigCanvas.current.isEmpty()) {
      toast.error(shared.SignatureRequired || 'Please add signature before closing')
      
return
    }

    const signature = sigCanvas.current.getTrimmedCanvas().toDataURL('image/png')

    setLoading(true)

    try {
      await closeIncident(incidentId, incidentNumber, notes, lessonsLearned, signature)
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

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <TextField
            fullWidth
            multiline
            rows={2}
            variant='filled'
            label={shared.CloseNotes || 'Closure Notes (Optional)'}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          <TextField
            fullWidth
            required
            multiline
            rows={3}
            variant='filled'
            label={shared.LessonsLearned || 'Lessons Learned'}
            value={lessonsLearned}
            onChange={(e) => setLessonsLearned(e.target.value)}
            placeholder={shared.LessonsLearnedRequired || 'Lessons learned is required'}
          />

          <Box>
            <Typography variant='body2' sx={{ mb: 1, fontWeight: 500 }}>
              {shared.Signature || 'Digital Signature'} <span style={{ color: 'var(--mui-palette-error-main)' }}>*</span>
            </Typography>
            <Box
              sx={{
                border: '1px solid var(--mui-palette-divider)',
                borderRadius: 1,
                bgcolor: 'background.paper',
                overflow: 'hidden'
              }}
            >
              <SignatureCanvas
                ref={sigCanvas}
                penColor='black'
                canvasProps={{
                  width: 550,
                  height: 150,
                  className: 'sigCanvas',
                  style: { width: '100%', height: '150px' }
                }}
              />
            </Box>
            <Button size='small' color='secondary' onClick={handleClearSignature} sx={{ mt: 1 }}>
              {shared.ClearSignature || 'Clear Signature'}
            </Button>
          </Box>
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button variant='outlined' color='secondary' onClick={handleClose} disabled={loading}>
          {shared.Cancel || 'Cancel'}
        </Button>
        <PermissionGate permission={PERMISSIONS.INCIDENTS.CLOSE}>
          <Button
            variant='contained'
            color='error'
            onClick={handleSubmit}
            disabled={loading}
            startIcon={loading ? <CircularProgress size={18} color='inherit' /> : null}
          >
            {shared.CloseIncident || 'Close Incident'}
          </Button>
        </PermissionGate>
      </DialogActions>
    </Dialog>
  )
}

export default CloseIncidentModal
