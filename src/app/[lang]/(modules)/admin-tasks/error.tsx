'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'

interface Props {
  error: Error & { digest?: string }
  reset: () => void
}

const AdminTasksError = ({ error, reset }: Props) => (
  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', p: 4 }}>
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', maxWidth: 500, width: '100%' }}>
      <Box sx={{ height: 4, bgcolor: 'error.main' }} />
      <CardContent sx={{ p: 4, textAlign: 'center' }}>
        <Box sx={{ mb: 3, fontSize: 48, color: 'error.main' }}>
          <i className='ri-alert-line' />
        </Box>
        <Typography variant='h5' fontWeight={700} sx={{ mb: 1 }}>
          Something went wrong
        </Typography>
        <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
          {error.message || 'An unexpected error occurred while loading task tracking.'}
        </Typography>
        <Button variant='contained' onClick={reset} startIcon={<i className='ri-refresh-line' />}>
          Try Again
        </Button>
      </CardContent>
    </Card>
  </Box>
)

export default AdminTasksError
