'use client'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

const AdminTaskTableEmpty = () => (
  <Box sx={{ textAlign: 'center', py: 8 }}>
    <i className='ri-inbox-line' style={{ fontSize: 48, color: '#999' }} />
    <Typography variant='h6' color='text.secondary' sx={{ mt: 2 }}>
      No tasks match your filters
    </Typography>
  </Box>
)

export default AdminTaskTableEmpty
