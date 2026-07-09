'use client'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Card from '@mui/material/Card'
import { alpha } from '@mui/material/styles'

interface SPIEmptyStateProps {
  icon?: string
  title?: string
  description?: string
}

const SPIEmptyState = ({ icon = 'ri-bar-chart-2-line', title, description }: SPIEmptyStateProps) => (
  <Card sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'action.hover' }}>
    <Box className='flex flex-col items-center text-center py-8'>
      <Box className='flex items-center justify-center w-14 h-14 rounded-full mb-3' sx={{ bgcolor: theme => alpha(theme.palette.primary.main, 0.1) }}>
        <i className={`${icon} text-2xl text-primary`} />
      </Box>
      <Typography variant='body1' className='text-textSecondary'>{title || 'No Result Yet'}</Typography>
      <Typography variant='body2' className='text-textSecondary'>{description || 'Enter values and click Calculate'}</Typography>
    </Box>
  </Card>
)

export default SPIEmptyState
