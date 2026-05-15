'use client'

import { Box } from '@mui/material'
import { useEquipmentTranslations } from '@/hooks/useEquipmentTranslations'
import { EquipmentStatus } from '@/types/equipment'

interface EquipmentStatusBadgeProps {
  status: EquipmentStatus | number
  statusName?: string | null
  size?: 'small' | 'medium'
}

const EquipmentStatusBadge = ({ status, statusName, size = 'medium' }: EquipmentStatusBadgeProps) => {
  const t = useEquipmentTranslations()

  const isReady = status === EquipmentStatus.READY
  const needsMaintenance = status === EquipmentStatus.NEEDS_MAINTENANCE
  const outOfService = status === EquipmentStatus.OUT_OF_SERVICE

  const label = isReady
    ? (t?.status?.ready ?? statusName ?? 'Ready')
    : needsMaintenance
      ? (t?.status?.needsMaintenance ?? statusName ?? 'Needs Maintenance')
      : outOfService
        ? (t?.status?.outOfService ?? statusName ?? 'Out of Service')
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
        ...(isReady && { color: 'success.dark', bgcolor: 'success.lighter' }),
        ...(needsMaintenance && { color: 'warning.dark', bgcolor: 'warning.lighter' }),
        ...(outOfService && { color: 'error.dark', bgcolor: 'error.lighter' }),
        ...(!isReady && !needsMaintenance && !outOfService && { color: 'text.secondary', bgcolor: 'action.hover' })
      }}
    >
      {isReady && <i className='ri-checkbox-circle-fill' style={{ fontSize: size === 'small' ? 12 : 14 }} />}
      {needsMaintenance && <i className='ri-tools-fill' style={{ fontSize: size === 'small' ? 12 : 14 }} />}
      {outOfService && <i className='ri-close-circle-fill' style={{ fontSize: size === 'small' ? 12 : 14 }} />}
      {!isReady && !needsMaintenance && !outOfService && (
        <i className='ri-question-fill' style={{ fontSize: size === 'small' ? 12 : 14 }} />
      )}
      {label}
    </Box>
  )
}

export default EquipmentStatusBadge
