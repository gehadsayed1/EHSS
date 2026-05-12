'use client'

import { Box } from '@mui/material'
import { useEnvironmentalTranslations } from '@/hooks/useEnvironmentalTranslations'

interface RequirementStatusBadgeProps {
  /**
   * 1 = Open
   * 2 = Completed
   * 3 = Overdue
   * 4 = Approved
   * 5 = Rejected  ← confirmed from API response
   */
  status: number
  size?: 'small' | 'medium'
}

const RequirementStatusBadge = ({ status, size = 'medium' }: RequirementStatusBadgeProps) => {
  const t = useEnvironmentalTranslations()

  const isOpen = status === 1
  const isCompleted = status === 2
  const isOverdue = status === 3
  const isApproved = status === 4
  const isRejected = status === 5

  const label = isOpen
    ? t.requirements.status.open
    : isCompleted
      ? t.requirements.status.completed
      : isOverdue
        ? t.requirements.status.overdue
        : isApproved
          ? t.requirements.status.approved
          : isRejected
            ? (t.requirements.status.rejected ?? 'Rejected')
            : ''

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
        ...(isCompleted && { color: 'primary.dark', bgcolor: 'primary.lighter' }),
        ...(isOverdue && { color: 'error.dark', bgcolor: 'error.lighter' }),
        ...(isApproved && { color: 'success.dark', bgcolor: 'success.lighter' }),
        ...(isRejected && { color: 'error.dark', bgcolor: 'error.lighter' }),
        ...(!isOpen &&
          !isCompleted &&
          !isOverdue &&
          !isApproved &&
          !isRejected && {
            color: 'text.secondary',
            bgcolor: 'action.hover'
          })
      }}
    >
      {isOpen && <i className='ri-time-line' style={{ fontSize: size === 'small' ? 12 : 14 }} />}
      {isCompleted && <i className='ri-checkbox-circle-fill' style={{ fontSize: size === 'small' ? 12 : 14 }} />}
      {isOverdue && <i className='ri-alarm-warning-fill' style={{ fontSize: size === 'small' ? 12 : 14 }} />}
      {isApproved && <i className='ri-shield-check-fill' style={{ fontSize: size === 'small' ? 12 : 14 }} />}
      {isRejected && <i className='ri-close-circle-fill' style={{ fontSize: size === 'small' ? 12 : 14 }} />}
      {label}
    </Box>
  )
}

export default RequirementStatusBadge
