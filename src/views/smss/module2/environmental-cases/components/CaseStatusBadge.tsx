'use client'

import { Box } from '@mui/material'
import { useParams } from 'next/navigation'

interface CaseStatusBadgeProps {
  status: number
  statusName: string
  statusNameAr: string
  size?: 'small' | 'medium'
}

const CaseStatusBadge = ({ status, statusName, statusNameAr, size = 'medium' }: CaseStatusBadgeProps) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const label = isAr ? statusNameAr : statusName

  const isOpen = status === 1
  const isClosed = status === 2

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
        ...(isOpen && {
          color: 'success.dark',
          bgcolor: 'success.lighter'
        }),
        ...(isClosed && {
          color: 'text.secondary',
          bgcolor: 'action.hover'
        }),
        ...(!isOpen &&
          !isClosed && {
            color: 'warning.dark',
            bgcolor: 'warning.lighter'
          })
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
