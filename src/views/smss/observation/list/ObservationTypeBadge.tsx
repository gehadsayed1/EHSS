'use client'

import { Chip } from '@mui/material'

import { OBSERVATION_TYPES } from '../constants/observationConstants'
import { useObservationTranslations } from '@/hooks/useObservationTranslations'

interface Props {
  type: number
  size?: 'small' | 'medium'
}

const TYPE_COLORS: Record<string, { color: string; bgcolor: string }> = {
  warning: { color: 'warning.dark', bgcolor: 'warning.lighter' },
  error: { color: 'error.dark', bgcolor: 'error.lighter' },
  success: { color: 'success.dark', bgcolor: 'success.lighter' },
  info: { color: 'info.dark', bgcolor: 'info.lighter' },
  primary: { color: 'primary.dark', bgcolor: 'primary.lighter' },
  default: { color: 'text.secondary', bgcolor: 'action.hover' }
}

const ObservationTypeBadge = ({ type, size = 'small' }: Props) => {
  const t = useObservationTranslations()
  const obsType = OBSERVATION_TYPES.find(ot => ot.value === type)

  if (!obsType) return null

  const colors = TYPE_COLORS[obsType.color] ?? TYPE_COLORS.default
  const typeKeys = t?.observationTypes
  const labelKey = ['hazard', 'incident', 'complain', 'suggestion', 'question', 'general', 'workPermit']
  const label = typeKeys?.[labelKey[type] as keyof typeof typeKeys] as string ?? obsType.labelEn

  return (
    <Chip
      size={size}
      icon={<i className={obsType.icon} style={{ fontSize: size === 'small' ? 13 : 15 }} />}
      label={label}
      sx={{
        fontWeight: 600,
        fontSize: size === 'small' ? '0.72rem' : '0.8rem',
        borderRadius: '8px',
        color: colors.color,
        bgcolor: colors.bgcolor,
        '& .MuiChip-icon': { ml: 0.5 }
      }}
    />
  )
}

export default ObservationTypeBadge
