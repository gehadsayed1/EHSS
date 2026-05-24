'use client'

import { Box } from '@mui/material'
import { useConfinedSpaceTranslations } from '@/hooks/useConfinedSpaceTranslations'

interface PermitStatusBadgeProps {
  status: number
  statusName?: string | null
  size?: 'small' | 'medium'
}

const PermitStatusBadge = ({ status, statusName, size = 'medium' }: PermitStatusBadgeProps) => {
  const t = useConfinedSpaceTranslations()

  const isDraft = status === 0
  const isPendingApproval = status === 1
  const isRevisionRequired = status === 2
  const isApproved = status === 3
  const isReadyToStart = status === 4
  const isInProgress = status === 5
  const isCompleted = status === 6
  const isClosed = status === 7

  const label = isDraft
    ? (t?.status?.draft ?? statusName ?? 'Draft')
    : isPendingApproval
      ? (t?.status?.underReview ?? statusName ?? 'Pending Approval')
      : isRevisionRequired
        ? (statusName ?? 'Revision Required')
        : isApproved
          ? (t?.status?.approved ?? statusName ?? 'Approved')
          : isReadyToStart
            ? (statusName ?? 'Ready to Start')
            : isInProgress
              ? (t?.status?.inProgress ?? statusName ?? 'In Progress')
              : isCompleted
                ? (t?.status?.completed ?? statusName ?? 'Completed')
                : isClosed
                  ? (t?.status?.closed ?? statusName ?? 'Closed')
                  : (statusName ?? String(status))

  const icon = isDraft
    ? 'ri-draft-line'
    : isPendingApproval
      ? 'ri-time-line'
      : isRevisionRequired
        ? 'ri-arrow-go-back-line'
        : isApproved
          ? 'ri-shield-check-line'
          : isReadyToStart
            ? 'ri-rocket-line'
            : isInProgress
              ? 'ri-play-circle-line'
              : isCompleted
                ? 'ri-check-double-line'
                : isClosed
                  ? 'ri-lock-line'
                  : 'ri-question-line'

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
        ...(isDraft && { color: 'warning.dark', bgcolor: 'warning.lighter' }),
        ...(isPendingApproval && { color: 'info.dark', bgcolor: 'info.lighter' }),
        ...(isRevisionRequired && { color: 'error.dark', bgcolor: 'error.lighter' }),
        ...(isApproved && { color: 'success.dark', bgcolor: 'success.lighter' }),
        ...(isReadyToStart && { color: 'primary.dark', bgcolor: 'primary.lighter' }),
        ...(isInProgress && { color: 'primary.dark', bgcolor: 'primary.lighter' }),
        ...(isCompleted && { color: 'success.dark', bgcolor: 'success.lighter' }),
        ...(isClosed && { color: 'text.secondary', bgcolor: 'action.hover' }),
        '& .MuiChip-root': {
          boxShadow: '0 0 0 1px rgba(0,0,0,0.06)'
        }
      }}
    >
      <i className={icon} style={{ fontSize: size === 'small' ? 12 : 14 }} />
      {label}
    </Box>
  )
}

export default PermitStatusBadge
