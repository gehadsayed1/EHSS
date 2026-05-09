'use client'

import { Box, Typography, CircularProgress } from '@mui/material'
import type { InspectionLoadingStateProps } from '../types/inspectionPerform'

const InspectionLoadingState = ({
  message,
  t
}: InspectionLoadingStateProps) => {
  const displayMessage = message || t.shared.common.loading

  return (
    <Box py={10} textAlign='center'>
      <CircularProgress />
      <Typography mt={2}>
        {displayMessage}
      </Typography>
    </Box>
  )
}

export default InspectionLoadingState
