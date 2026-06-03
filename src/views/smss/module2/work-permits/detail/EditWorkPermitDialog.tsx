'use client'

import { useState } from 'react'
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, MenuItem, CircularProgress, Alert
} from '@mui/material'
import { useWorkPermitTranslations } from '@/hooks/useWorkPermitTranslations'
import { updatePermitStatusAction } from '@/server/actions/workPermitActions'
import { WorkPermitStatus, WORK_PERMIT_STATUS_CONFIG } from '@/services/operations-safety-services/workPermits'
import type { WorkPermitDetail } from '@/services/operations-safety-services/workPermits'

interface Props {
  open: boolean
  setOpen: (v: boolean) => void
  permit: WorkPermitDetail
  onSuccess: () => void
}

const EditWorkPermitDialog = ({ open, setOpen, permit, onSuccess }: Props) => {
  const t = useWorkPermitTranslations()
  const [status, setStatus] = useState(String(permit.status))
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSave = async () => {
    setSubmitting(true)
    setError('')
    try {
      const result = await updatePermitStatusAction(permit.id, status)
      if (!result.success) {
        setError(result.error || 'Failed to update')
        return
      }
      onSuccess()
    } catch {
      setError('An unexpected error occurred')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onClose={() => setOpen(false)} maxWidth='sm' fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>{t?.common?.edit ?? 'Edit Permit'}</DialogTitle>
      <DialogContent sx={{ py: 3 }}>
        {error && <Alert severity='error' sx={{ mb: 2 }}>{error}</Alert>}
        <TextField
          select
          fullWidth
          label={t?.filter?.status ?? 'Status'}
          value={status}
          onChange={e => setStatus(e.target.value)}
          size='small'
        >
          {Object.entries(WORK_PERMIT_STATUS_CONFIG).map(([value, cfg]) => (
            <MenuItem key={value} value={value}>{cfg.label}</MenuItem>
          ))}
        </TextField>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
        <Button onClick={() => setOpen(false)} disabled={submitting} color='inherit'>
          {t?.common?.cancel ?? 'Cancel'}
        </Button>
        <Button
          variant='contained'
          onClick={handleSave}
          disabled={submitting}
          startIcon={submitting ? <CircularProgress size={16} color='inherit' /> : undefined}
        >
          {submitting ? (t?.common?.saving ?? 'Saving...') : (t?.common?.save ?? 'Save')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default EditWorkPermitDialog
