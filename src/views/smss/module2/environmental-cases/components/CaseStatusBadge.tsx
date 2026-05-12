'use client'

import { Box } from '@mui/material'
import { useEnvironmentalTranslations } from '@/hooks/useEnvironmentalTranslations'

interface CaseStatusBadgeProps {
  /** 0 = Open, 1 = Closed (confirmed from API response) */
  status: number
  /** statusName from the API response — used as fallback when translations unavailable */
  statusName?: string | null
  size?: 'small' | 'medium'
}

const CaseStatusBadge = ({ status, statusName, size = 'medium' }: CaseStatusBadgeProps) => {
  const t = useEnvironmentalTranslations()

  const isOpen = status === 0
  const isClosed = status === 1

  // Priority: translated label → API statusName → numeric fallback
  const label = isOpen
    ? (t?.status?.open ?? statusName ?? 'Open')
    : isClosed
      ? (t?.status?.closed ?? statusName ?? 'Closed')
      : (statusName ?? String(status))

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
        ...(isOpen && { color: 'success.dark', bgcolor: 'success.lighter' }),
        ...(isClosed && { color: 'text.secondary', bgcolor: 'action.hover' }),
        ...(!isOpen && !isClosed && { color: 'warning.dark', bgcolor: 'warning.lighter' })
      }}
    >
      {isOpen && <i className='ri-door-open-fill' style={{ fontSize: size === 'small' ? 12 : 14 }} />}
      {isClosed && <i className='ri-lock-fill' style={{ fontSize: size === 'small' ? 12 : 14 }} />}
      {!isOpen && !isClosed && <i className='ri-time-fill' style={{ fontSize: size === 'small' ? 12 : 14 }} />}
      {label}
    </Box>
  )
}

export default CaseStatusBadge
