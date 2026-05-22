'use client'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import type { KPILevel } from '@/types/spi'
import { getStatusColor, getLevelLabel } from '@/utils/spi'

interface SPIGaugeProps {
  value: number
  level: KPILevel
  maxValue?: number
  dictionary: Record<string, any>
  size?: number
}

const SPIGauge = ({ value, level, maxValue = 10, dictionary, size = 180 }: SPIGaugeProps) => {
  const color = getStatusColor(level)
  const percentage = Math.min((value / maxValue) * 100, 100)
  const radius = size / 2 - 20
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (percentage / 100) * circumference
  const label = getLevelLabel(level, dictionary)

  return (
    <Box className='flex flex-col items-center'>
      <Box sx={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} className='transform -rotate-90'>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill='none'
            stroke='#e0e0e0'
            strokeWidth={12}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill='none'
            stroke={color}
            strokeWidth={12}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap='round'
            className='transition-all duration-1000 ease-out'
          />
        </svg>
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <Typography variant='h5' className='font-bold' sx={{ color }}>
            {value.toFixed(2)}
          </Typography>
          <Typography variant='caption' className='text-textSecondary'>
            {label}
          </Typography>
        </Box>
      </Box>
    </Box>
  )
}

export default SPIGauge
