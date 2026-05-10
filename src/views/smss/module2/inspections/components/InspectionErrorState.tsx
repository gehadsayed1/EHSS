'use client'

import { Box, Alert, Typography, Button } from '@mui/material'
import { Play } from 'lucide-react'
import type { InspectionErrorStateProps } from '../types/inspectionPerform'

const InspectionErrorState = ({
  title,
  onRetry,
  t
}: InspectionErrorStateProps) => {
  return (
    <Box py={10} textAlign='center'>
      <Alert severity='error' sx={{ mb: 2 }}>
        <Typography variant='body1' fontWeight='bold'>
          {title}
        </Typography>
        <Typography variant='body2' sx={{ mt: 1 }}>
          {t?.inspection?.execution?.errors?.consoleInfo || 'Please check the browser console for detailed error information and try again.'}
        </Typography>
      </Alert>
      <Button 
        variant='contained' 
        onClick={onRetry} 
        sx={{ mt: 2 }}
        startIcon={<Play size={16} />}
      >
        {t.shared.common.retry}
      </Button>
    </Box>
  )
}

export default InspectionErrorState
