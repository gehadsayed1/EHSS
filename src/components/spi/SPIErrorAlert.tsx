'use client'

import Alert from '@mui/material/Alert'
import Typography from '@mui/material/Typography'

interface SPIErrorAlertProps {
  message: string
  dictionary?: Record<string, any>
  onRetry?: () => void
}

const SPIErrorAlert = ({ message, dictionary, onRetry }: SPIErrorAlertProps) => (
  <Alert
    severity='error'
    action={onRetry ? (
      <Typography
        component='span'
        onClick={onRetry}
        sx={{ cursor: 'pointer', fontWeight: 600, textDecoration: 'underline', fontSize: '0.8rem' }}
      >
        {dictionary?.spi?.retry || 'Retry'}
      </Typography>
    ) : undefined}
    sx={{ mb: 2 }}
  >
    {message}
  </Alert>
)

export default SPIErrorAlert
