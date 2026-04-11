'use client'

import React, { useState } from 'react'
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Box, Typography } from '@mui/material'
import { useDictionary } from '@/contexts/DictionaryContext'
import UserSelect from './UserSelect'
import { assignOfficer } from '@/services/incidentService'
import { toast } from 'react-hot-toast'

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  incidentId: string
  incidentNumber: string
  onSuccess?: () => void
}

const AssignOfficerModal = ({ open, setOpen, incidentId, incidentNumber, onSuccess }: Props) => {
  const dictionary = useDictionary()
  const [selectedOfficerId, setSelectedOfficerId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleClose = () => {
    setOpen(false)
    setSelectedOfficerId(null)
  }

  const handleSubmit = async () => {
    if (!selectedOfficerId) return

    setLoading(true)
    try {
      await assignOfficer(incidentId, selectedOfficerId)
      toast.success(dictionary['shared'].AssignOfficerSuccess || 'Officer assigned successfully')
      onSuccess?.()
      handleClose()
    } catch (error) {
      console.error('Failed to assign officer', error)
      toast.error(dictionary['register'].validation.generalError || 'Failed to assign officer')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle sx={{ textAlign: 'center', pt: 6 }}>
        <Typography variant="h4" fontWeight={700}>
          {dictionary['shared'].AssignOfficer}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {incidentNumber}
        </Typography>
      </DialogTitle>
      <DialogContent sx={{ pb: 6 }}>
        <Box sx={{ mt: 4 }}>
          <UserSelect
            label={dictionary['shared'].DirectOfficer}
            placeholder={dictionary['shared'].pick}
            value={selectedOfficerId}
            onChange={setSelectedOfficerId}
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', pb: 6 }}>
        <Button onClick={handleClose} variant="outlined" color="secondary" disabled={loading}>
          {dictionary['shared'].Cancel}
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={!selectedOfficerId || loading}
          sx={{ minWidth: 120 }}
        >
          {loading ? dictionary['shared'].Loading : dictionary['shared'].Confirm}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default AssignOfficerModal
