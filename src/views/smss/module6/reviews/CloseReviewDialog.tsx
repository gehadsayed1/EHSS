'use client'

import { useState, useRef } from 'react'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Alert,
  CircularProgress
} from '@mui/material'
import SignatureCanvas from 'react-signature-canvas'

import { closeRiskAction } from '@/server/actions/reviewActions'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  open: boolean
  riskId: string
  onClose: () => void
  onSuccess: () => void
}

const CloseReviewDialog = ({ open, riskId, onClose, onSuccess }: Props) => {
  const sigRef = useRef<SignatureCanvas>(null)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const handleClose = () => {
    if (!saving) {
      setError(null)
      sigRef.current?.clear()
      onClose()
    }
  }

  const handleSubmit = async () => {
    setError(null)

    if (!sigRef.current || sigRef.current.isEmpty()) {
      setError('Signature is required.')
      
return
    }

    const signature = sigRef.current.toDataURL('image/png')

    setSaving(true)

    try {
      const result = await closeRiskAction(riskId, signature)

      if (!result.success) throw new Error(result.error ?? 'Failed to close risk.')
      onSuccess()
      handleClose()
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.title ||
        (typeof err?.response?.data === 'string' ? err.response.data : null) ||
        err?.message ||
        'Failed to close risk.'

      setError(msg)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth='sm' fullWidth>
      <DialogTitle>Close Risk</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          {error && (
            <Alert severity='error' onClose={() => setError(null)}>
              {error}
            </Alert>
          )}
          <Typography variant='body2' color='text.secondary'>
            This will permanently close the risk and all its reviews. Please sign below to confirm.
          </Typography>
          <Box>
            <Typography variant='body2' fontWeight={600} sx={{ mb: 1 }}>
              Signature *
            </Typography>
            <Box
              sx={{
                border: '1px solid',
                borderColor: 'grey.400',
                borderRadius: 1,
                overflow: 'hidden',
                bgcolor: '#fff'
              }}
            >
              <SignatureCanvas
                ref={sigRef}
                penColor='#1a1a1a'
                canvasProps={{ width: 460, height: 160, style: { display: 'block' } }}
              />
            </Box>
            <Button size='small' variant='text' onClick={() => sigRef.current?.clear()} sx={{ mt: 0.5 }}>
              Clear Signature
            </Button>
          </Box>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={saving}>
          Cancel
        </Button>
        <PermissionGate permission={PERMISSIONS.RISKS.CLOSE}>
          <Button
            variant='contained'
            color='error'
            onClick={handleSubmit}
            disabled={saving}
            startIcon={saving ? <CircularProgress size={16} color='inherit' /> : <i className='ri-lock-line' />}
          >
            Close Risk
          </Button>
        </PermissionGate>
      </DialogActions>
    </Dialog>
  )
}

export default CloseReviewDialog
