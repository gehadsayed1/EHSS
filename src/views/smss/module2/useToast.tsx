import { useState, useCallback } from 'react'

import type { AlertColor } from '@mui/material'
import { Snackbar, Alert } from '@mui/material'

interface ToastConfig {
  message: string
  severity: AlertColor // 'error' | 'success' | 'warning' | 'info'
}

export const useToast = () => {
  const [toast, setToast] = useState<ToastConfig | null>(null)

  const showToast = useCallback((msg: string, sev: AlertColor = 'error') => {
    setToast({ message: msg, severity: sev })
  }, [])

  const handleClose = () => setToast(null)

  const ToastElement = (
    <Snackbar
      open={!!toast}
      autoHideDuration={4000}
      onClose={handleClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
    >
      <Alert severity={toast?.severity || 'info'} variant='filled' onClose={handleClose} sx={{ width: '100%' }}>
        {toast?.message}
      </Alert>
    </Snackbar>
  )

  return { showToast, ToastElement }
}
