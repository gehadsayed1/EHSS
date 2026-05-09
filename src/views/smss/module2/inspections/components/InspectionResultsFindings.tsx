import React from 'react'
import {
  Box,
  Typography
} from '@mui/material'
import Inspector from '../inspection-corrective-actions/Inspector'

interface InspectionResultsFindingsProps {
  data: any
  inspectionId: string
  t: any
}

const InspectionResultsFindings: React.FC<InspectionResultsFindingsProps> = ({
  data,
  inspectionId,
  t
}) => {
  return (
    <Box>
      <Typography variant='h6' fontWeight={600} mb={3}>
        {t?.detail?.resultsFindings?.title || 'Inspection Results & Findings Management'}
      </Typography>
      
      {/* Inspector component for handling non-compliant items */}
      {data?.results && data.results.length > 0 && (
        <Box>
          <Inspector 
            inspectionId={inspectionId}
            templateId={data.templateId}
            results={data.results}
          />
        </Box>
      )}
      
      {!data?.results || data.results.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant='h6' color='text.secondary' gutterBottom>
            {t?.detail?.resultsFindings?.noResults || 'No inspection results available'}
          </Typography>
          <Typography color='text.secondary' variant='body2'>
            {t?.detail?.resultsFindings?.executeFirst || 'Execute the inspection first to manage results and findings'}
          </Typography>
        </Box>
      ) : null}
    </Box>
  )
}

export default InspectionResultsFindings
