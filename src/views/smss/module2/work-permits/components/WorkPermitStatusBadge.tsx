'use client'

import { Chip } from '@mui/material'
import { WorkPermitStatus } from '@/services/operations-safety-services/workPermits'
import { WORK_PERMIT_STATUS_CONFIG } from '@/services/operations-safety-services/workPermits'
import { useWorkPermitTranslations } from '@/hooks/useWorkPermitTranslations'

interface Props {
  status: number
  size?: 'small' | 'medium'
}

const WorkPermitStatusBadge = ({ status, size = 'medium' }: Props) => {
  const t = useWorkPermitTranslations()
  const config = WORK_PERMIT_STATUS_CONFIG[status] ?? { label: 'Unknown', labelAr: 'غير معروف', color: '#999' }

  const labelMap: Record<number, string> = {
    [WorkPermitStatus.Draft]: t?.status?.draft ?? 'Draft',
    [WorkPermitStatus.Pending]: t?.status?.pending ?? 'Pending',
    [WorkPermitStatus.Approved]: t?.status?.approved ?? 'Approved',
    [WorkPermitStatus.InProgress]: t?.status?.inProgress ?? 'In Progress',
    [WorkPermitStatus.Completed]: t?.status?.completed ?? 'Completed',
    [WorkPermitStatus.Closed]: t?.status?.closed ?? 'Closed'
  }

  return (
    <Chip
      label={labelMap[status] ?? config.label}
      size={size}
      variant='tonal'
      sx={{
        height: size === 'small' ? 24 : 28,
        fontWeight: 600,
        fontSize: size === 'small' ? '0.75rem' : '0.8125rem',
        bgcolor: `${config.color}20`,
        color: config.color,
        '& .MuiChip-label': { px: size === 'small' ? 1.5 : 2 }
      }}
    />
  )
}

export default WorkPermitStatusBadge
