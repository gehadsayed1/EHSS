import React from 'react'
import { Box } from '@mui/material'
import InspectionDetailContent from '../InspectionDetailContent'

interface InspectionOverviewProps {
  data: any
}

const InspectionOverview: React.FC<InspectionOverviewProps> = ({
  data
}) => {
  return (
    <Box>
      <InspectionDetailContent />
    </Box>
  )
}

export default InspectionOverview
