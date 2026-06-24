'use client'

import { Box } from '@mui/material'

import InspectionChecklistsListTable from './InspectionChecklistsListTable'

export default function InspectionChecklistsSettings() {
  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      <InspectionChecklistsListTable />
    </Box>
  )
}
