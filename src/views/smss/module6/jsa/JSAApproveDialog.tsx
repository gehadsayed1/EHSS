'use client'

import { useState, useRef } from 'react'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Alert,
  CircularProgress,
  Typography,
  Divider
} from '@mui/material'
import SignatureCanvas from 'react-signature-canvas'

import { approveJSAAction } from '@/server/actions/jsaActions'
import type { JSAResponse } from '@/services/jsaService'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  open: boolean
  jsaId: string
  onClose: () => void
  onSuccess: (updated: JSAResponse, signature: string) => void
}

const JSAApproveDialog = ({ open, jsaId, onClose, onSuccess }: Props) => {
  const sigRef = useRef<SignatureCanvas>(null)
  const [expiryDate, setExpiryDate] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const handleApprove = async () => {
    setError(null)

    if (!sigRef.current || sigRef.current.isEmpty()) {
      setError('Signature is required to approve.')
      
return
    }

    const signature = sigRef.current.toDataURL('image/png')

    setSaving(true)

    try {
      const result = await approveJSAAction(jsaId, {
        jsaTaskId: jsaId,
        signature,
        expiryDate: expiryDate || null
      })

      if (!result.success || !result.data) throw new Error(result.error ?? 'Failed to approve JSA.')
      onSuccess(result.data, signature)
      onClose()
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to approve JSA.')
    } finally {
      setSaving(false)
    }
  }

  const handleClose = () => {
    if (saving) return
    setError(null)
    setExpiryDate('')
    sigRef.current?.clear()
    onClose()
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth='sm' fullWidth>
      <DialogTitle>Approve JSA</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
          {error && (
            <Alert severity='error' onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          <TextField
            label='Expiry Date (optional)'
            type='date'
            size='small'
            value={expiryDate}
            onChange={e => setExpiryDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
            helperText='Leave blank for no expiry'
          />

          <Divider />

          <Box>
            <Typography variant='body2' fontWeight={600} sx={{ mb: 1 }}>
              Approver Signature <span style={{ color: 'red' }}>*</span>
            </Typography>
            <Box
              sx={{
                border: '1px solid',
                borderColor: 'grey.400',
                borderRadius: 1,
                overflow: 'hidden',
                bgcolor: '#fff',
                cursor: 'crosshair'
              }}
            >
              <SignatureCanvas
                ref={sigRef}
                penColor='#1a1a1a'
                canvasProps={{
                  width: 500,
                  height: 160,
                  style: { display: 'block', width: '100%' }
                }}
              />
            </Box>
            <Button
              size='small'
              variant='text'
              color='inherit'
              onClick={() => sigRef.current?.clear()}
              sx={{ mt: 0.5, fontSize: '0.75rem' }}
            >
              <i className='ri-eraser-line' style={{ marginRight: 4 }} />
              Clear Signature
            </Button>
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} disabled={saving}>
          Cancel
        </Button>
        <PermissionGate permission={PERMISSIONS.JSA.APPROVE}>
          <Button
            variant='contained'
            color='success'
            onClick={handleApprove}
            disabled={saving}
            startIcon={
              saving ? <CircularProgress size={16} color='inherit' /> : <i className='ri-checkbox-circle-line' />
            }
          >
            Approve
          </Button>
        </PermissionGate>
      </DialogActions>
    </Dialog>
  )
}

export default JSAApproveDialog
