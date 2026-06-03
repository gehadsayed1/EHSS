'use client'

import { Box } from '@mui/material'

import { TaskStatus, TASK_STATUS_CONFIG } from '../constants/taskConstants'
import { useTaskTranslations } from '@/hooks/useTaskTranslations'

interface Props {
  status: number
  statusName?: string | null
  size?: 'small' | 'medium'
}

const TaskStatusBadge = ({ status, statusName, size = 'medium' }: Props) => {
  const t = useTaskTranslations()
  const config = TASK_STATUS_CONFIG[status as TaskStatus] ?? TASK_STATUS_CONFIG[TaskStatus.InProgress]
  const label = (t?.status?.[config.labelKey as keyof typeof t.status] as string) ?? statusName ?? String(status)

  return (
    <Box
      component='span'
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75,
        px: size === 'small' ? 1.25 : 1.75,
        py: size === 'small' ? 0.25 : 0.5,
        borderRadius: '8px',
        fontSize: size === 'small' ? '0.72rem' : '0.78rem',
        fontWeight: 700,
        whiteSpace: 'nowrap',
        color: config.color,
        bgcolor: config.bgcolor
      }}
    >
      <i className={config.icon} style={{ fontSize: size === 'small' ? 12 : 14 }} />
      {label}
    </Box>
  )
}

export default TaskStatusBadge
