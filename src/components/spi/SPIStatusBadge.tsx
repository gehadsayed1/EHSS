'use client'

import Chip from '@mui/material/Chip'
import type { KPILevel } from '@/types/spi'
import { getMuiColorForLevel, getLevelLabel } from '@/utils/spi'

interface SPIStatusBadgeProps {
  level: KPILevel
  dictionary: Record<string, any>
  size?: 'small' | 'medium'
}

const SPIStatusBadge = ({ level, dictionary, size = 'small' }: SPIStatusBadgeProps) => {
  const label = getLevelLabel(level, dictionary)
  const color = getMuiColorForLevel(level)

  return (
    <Chip
      label={label}
      color={color}
      size={size}
      variant='filled'
      className='font-medium'
    />
  )
}

export default SPIStatusBadge
