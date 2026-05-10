'use client'

import { Box, Typography, CircularProgress } from '@mui/material'
import type { InspectionProgressProps } from '../types/inspectionPerform'

const InspectionProgress = ({
  currentStep,
  t
}: InspectionProgressProps) => {
  const progressPercentage = currentStep.total > 0 
    ? (currentStep.current / currentStep.total) * 100 
    : 0

  return (
    <Box py={5} textAlign='center'>
      <CircularProgress 
        variant='determinate' 
        value={progressPercentage} 
        size={60} 
      />
      <Typography mt={2} fontWeight='bold'>
        {currentStep.message}
      </Typography>
      {currentStep.total > 0 && (
        <Typography variant='caption' display='block' mt={1}>
          {t.inspection.progress.processing.replace('{current}', currentStep.current.toString()).replace('{total}', currentStep.total.toString())}
        </Typography>
      )}
    </Box>
  )
}

export default InspectionProgress
