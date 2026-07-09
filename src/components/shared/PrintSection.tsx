'use client'

import { Box, Typography } from '@mui/material'
import type { ReactNode } from 'react'

interface PrintSectionProps {
  title: string
  children: ReactNode
  isRtl?: boolean
  spacing?: number
}

export default function PrintSection({ title, children, isRtl, spacing = 3 }: PrintSectionProps) {
  return (
    <Box className='prevent-split' sx={{ mb: spacing }}>
      <Typography className='print-section-title' sx={{ textAlign: isRtl ? 'right' : 'left' }}>
        {title}
      </Typography>
      <Box sx={{ px: isRtl ? 0 : 0 }}>{children}</Box>
    </Box>
  )
}
