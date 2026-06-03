'use client'

import { Chip } from '@mui/material'

import { TASK_SOURCES } from '../constants/taskConstants'
import { useTaskTranslations } from '@/hooks/useTaskTranslations'

interface Props {
  source: number
  size?: 'small' | 'medium'
}

const SOURCE_COLORS: Record<number, { color: string; bgcolor: string }> = {
  0: { color: 'text.secondary', bgcolor: 'action.hover' },
  1: { color: 'info.dark', bgcolor: 'info.lighter' },
  2: { color: 'warning.dark', bgcolor: 'warning.lighter' },
  3: { color: 'success.dark', bgcolor: 'success.lighter' },
  4: { color: 'info.dark', bgcolor: 'info.lighter' },
  5: { color: 'error.dark', bgcolor: 'error.lighter' },
  6: { color: 'primary.dark', bgcolor: 'primary.lighter' }
}

const TaskSourceBadge = ({ source, size = 'small' }: Props) => {
  const t = useTaskTranslations()
  const src = TASK_SOURCES.find(s => s.value === source)

  if (!src) return null

  const colors = SOURCE_COLORS[source] ?? SOURCE_COLORS[0]
  const sourceKeys = t?.sources
  const labelKeys = ['manual', 'inspection', 'audit', 'environmental', 'observation', 'confinedSpace', 'equipment']
  const label = sourceKeys?.[labelKeys[source] as keyof typeof sourceKeys] as string ?? src.labelEn

  return (
    <Chip
      size={size}
      icon={<i className={src.icon} style={{ fontSize: size === 'small' ? 13 : 15 }} />}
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

export default TaskSourceBadge
