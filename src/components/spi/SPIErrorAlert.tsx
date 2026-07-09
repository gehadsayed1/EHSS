'use client'

import Alert from '@mui/material/Alert'
import Typography from '@mui/material/Typography'

interface SPIErrorAlertProps {
  message: string
  onRetry?: () => void
}

const SPIErrorAlert = ({ message, onRetry }: SPIErrorAlertProps) => (
  <Alert
    severity='error'
    action={onRetry ? (
      <Typography
        component='span'
        onClick={onRetry}
        sx={{ cursor: 'pointer', fontWeight: 600, textDecoration: 'underline', fontSize: '0.8rem' }}
      >
        Retry
      </Typography>
    ) : undefined}
    sx={{ mb: 2 }}
  >
    {message}
  </Alert>
)

export default SPIErrorAlert
