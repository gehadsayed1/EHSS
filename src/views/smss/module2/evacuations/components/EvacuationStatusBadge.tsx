'use client'

import { Box } from '@mui/material'
import { useEvacuationTranslations } from '@/hooks/useEvacuationTranslations'

interface EvacuationStatusBadgeProps {
  /**
   * 0 = Planned 🟡
   * 1 = In Progress 🔵
   * 2 = Completed ✅
   * 3 = Cancelled ⚫
   */
  status: number
  /** statusName from the API response — used as fallback when translations unavailable */
  statusName?: string | null
  size?: 'small' | 'medium'
}

const EvacuationStatusBadge = ({ status, statusName, size = 'medium' }: EvacuationStatusBadgeProps) => {
  const t = useEvacuationTranslations()

  const isPlanned = status === 0
  const isInProgress = status === 1
  const isCompleted = status === 2
  const isCancelled = status === 3

  // Priority: translated label → API statusName → numeric fallback
  const label = isPlanned
    ? (t?.status?.planned ?? statusName ?? 'Planned')
    : isInProgress
      ? (t?.status?.inProgress ?? statusName ?? 'In Progress')
      : isCompleted
        ? (t?.status?.completed ?? statusName ?? 'Completed')
        : isCancelled
          ? (t?.status?.cancelled ?? statusName ?? 'Cancelled')
          : (statusName ?? String(status))

  const px = size === 'small' ? 1.25 : 1.75
  const py = size === 'small' ? 0.25 : 0.5
  const fontSize = size === 'small' ? '0.72rem' : '0.78rem'
  const iconSize = size === 'small' ? 12 : 14

  return (
    <Box
      component='span'
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75,
        px,
        py,
        borderRadius: '8px',
        fontSize,
        fontWeight: 700,
        whiteSpace: 'nowrap',
        ...(isPlanned && { color: 'warning.dark', bgcolor: 'warning.lighter' }),
        ...(isInProgress && { color: 'info.dark', bgcolor: 'info.lighter' }),
        ...(isCompleted && { color: 'success.dark', bgcolor: 'success.lighter' }),
        ...(isCancelled && { color: 'text.secondary', bgcolor: 'action.hover' }),
        ...(!isPlanned &&
          !isInProgress &&
          !isCompleted &&
          !isCancelled && {
            color: 'text.secondary',
            bgcolor: 'action.hover'
          })
      }}
    >
      {isPlanned && <i className='ri-time-line' style={{ fontSize: iconSize }} />}
      {isInProgress && <i className='ri-loader-4-line' style={{ fontSize: iconSize }} />}
      {isCompleted && <i className='ri-checkbox-circle-fill' style={{ fontSize: iconSize }} />}
      {isCancelled && <i className='ri-close-circle-fill' style={{ fontSize: iconSize }} />}
      {!isPlanned && !isInProgress && !isCompleted && !isCancelled && (
        <i className='ri-question-line' style={{ fontSize: iconSize }} />
      )}
      {label}
    </Box>
  )
}

export default EvacuationStatusBadge
