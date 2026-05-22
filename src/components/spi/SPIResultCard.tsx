'use client'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import type { KPILevel } from '@/types/spi'
import { getColorForLevel } from '@/utils/spi'
import SPIStatusBadge from './SPIStatusBadge'

interface SPIResultCardProps {
  title: string
  value: string
  level: KPILevel
  formula: string
  dictionary: Record<string, any>
  loading?: boolean
}

const SPIResultCard = ({ title, value, level, formula, dictionary, loading }: SPIResultCardProps) => {
  const color = getColorForLevel(level)

  if (loading) {
    return (
      <Card className='animate-pulse'>
        <CardContent>
          <Box className='h-4 w-24 bg-gray-200 rounded mb-4' />
          <Box className='h-8 w-32 bg-gray-200 rounded mb-2' />
          <Box className='h-4 w-48 bg-gray-200 rounded' />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardContent>
        <Typography variant='subtitle2' className='text-textSecondary mb-2'>
          {title}
        </Typography>
        <Box className='flex items-center gap-3 mb-3'>
          <Typography
            variant='h4'
            className='font-bold'
            sx={{ color }}
          >
            {value}
          </Typography>
          <SPIStatusBadge level={level} dictionary={dictionary} size='medium' />
        </Box>
        <Typography variant='caption' className='text-textSecondary'>
          {dictionary?.spi?.formula || 'Formula'}: {formula}
        </Typography>
      </CardContent>
    </Card>
  )
}

export default SPIResultCard
