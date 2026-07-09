'use client'

import Box from '@mui/material/Box'
import Skeleton from '@mui/material/Skeleton'

interface SPILoadingSkeletonProps {
  rows?: number
}

const SPILoadingSkeleton = ({ rows = 3 }: SPILoadingSkeletonProps) => (
  <Box className='flex flex-col gap-2 p-4'>
    {Array.from({ length: rows }).map((_, i) => (
      <Skeleton key={i} variant='rounded' height={24} sx={{ width: `${60 + Math.random() * 40}%` }} />
    ))}
  </Box>
)

export default SPILoadingSkeleton
