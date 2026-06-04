'use client'

import { Box } from '@mui/material'

import { useConfinedSpaceTranslations } from '@/hooks/useConfinedSpaceTranslations'
import { getStatusConfig, PermitStatus } from '../workflow/confinedSpaceStateMachine'

interface PermitStatusBadgeProps {
  status: number
  statusName?: string | null
  size?: 'small' | 'medium'
}

const STATUS_COLORS: Record<PermitStatus, { color: string; bgcolor: string }> = {
  [PermitStatus.Draft]: { color: 'warning.dark', bgcolor: 'warning.lighter' },
  [PermitStatus.PendingApproval]: { color: 'info.dark', bgcolor: 'info.lighter' },
  [PermitStatus.Approved]: { color: 'success.dark', bgcolor: 'success.lighter' },
  [PermitStatus.InProgress]: { color: 'primary.dark', bgcolor: 'primary.lighter' },
  [PermitStatus.Completed]: { color: 'success.dark', bgcolor: 'success.lighter' },
  [PermitStatus.Closed]: { color: 'text.secondary', bgcolor: 'action.hover' }
}

const PermitStatusBadge = ({ status, statusName, size = 'medium' }: PermitStatusBadgeProps) => {
  const t = useConfinedSpaceTranslations()
  const config = getStatusConfig(status as PermitStatus)
  const colors = STATUS_COLORS[status as PermitStatus] ?? STATUS_COLORS[PermitStatus.Closed]

  const label = (t?.status?.[config.labelKey as keyof typeof t.status] as string | undefined) ?? statusName ?? String(status)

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
        color: colors.color,
        bgcolor: colors.bgcolor
      }}
    >
      <i className={config.icon} style={{ fontSize: size === 'small' ? 12 : 14 }} />
      {label}
    </Box>
  )
}

export default PermitStatusBadge
