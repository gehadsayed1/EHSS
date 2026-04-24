import { useState, useCallback } from 'react'

import { Snackbar, Alert } from '@mui/material'

export const useErrorToast = () => {
  const [error, setError] = useState<string | null>(null)

  const showError = useCallback((msg: string) => {
    setError(msg)
  }, [])

  const ErrorToast = (
    <Snackbar
      open={!!error}
      autoHideDuration={4000}
      onClose={() => setError(null)}
      anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
    >
      <Alert severity='error' variant='filled' onClose={() => setError(null)}>
        {error}
      </Alert>
    </Snackbar>
  )

  return { showError, ErrorToast }
}
