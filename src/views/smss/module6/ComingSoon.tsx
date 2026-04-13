'use client'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

type Props = {
  title: string
}

const ComingSoon = ({ title }: Props) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '400px',
        gap: 2
      }}
    >
      <i className='ri-tools-line' style={{ fontSize: 48, opacity: 0.4 }} />
      <Typography variant='h5' fontWeight={600}>
        {title}
      </Typography>
      <Typography color='text.secondary'>This section is under construction.</Typography>
    </Box>
  )
}

export default ComingSoon
