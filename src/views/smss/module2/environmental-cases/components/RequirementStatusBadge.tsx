'use client'

import { Box } from '@mui/material'
import { useParams } from 'next/navigation'

interface RequirementStatusBadgeProps {
  status: number
  statusName: string
  statusNameAr: string
  size?: 'small' | 'medium'
}

const RequirementStatusBadge = ({ status, statusName, statusNameAr, size = 'medium' }: RequirementStatusBadgeProps) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const label = isAr ? statusNameAr : statusName

  // 1 = Open, 2 = Completed, 3 = Overdue
  const isOpen = status === 1
  const isCompleted = status === 2
  const isOverdue = status === 3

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
        ...(isOpen && { color: 'info.dark', bgcolor: 'info.lighter' }),
        ...(isCompleted && { color: 'success.dark', bgcolor: 'success.lighter' }),
        ...(isOverdue && { color: 'error.dark', bgcolor: 'error.lighter' }),
        ...(!isOpen && !isCompleted && !isOverdue && { color: 'text.secondary', bgcolor: 'action.hover' })
      }}
    >
      {isOpen && <i className='ri-time-line' style={{ fontSize: size === 'small' ? 12 : 14 }} />}
      {isCompleted && <i className='ri-checkbox-circle-fill' style={{ fontSize: size === 'small' ? 12 : 14 }} />}
      {isOverdue && <i className='ri-alarm-warning-fill' style={{ fontSize: size === 'small' ? 12 : 14 }} />}
      {label}
    </Box>
  )
}

export default RequirementStatusBadge
