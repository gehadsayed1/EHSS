'use client'

import { Box, Button, Typography } from '@mui/material'

const Error = ({ reset }: { error: Error & { digest?: string }; reset: () => void }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 400, gap: 2 }}>
    <Typography variant='h6' color='error'>Failed to load inspection checklists</Typography>
    <Button variant='outlined' onClick={reset}>Try Again</Button>
  </Box>
)

export default Error
