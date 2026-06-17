import { Chip } from '@mui/material'

import { JSATaskStatus } from '@/types/risk/enums'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'

const getStatusColor = (status: number): 'default' | 'success' | 'error' => {
  if (status === JSATaskStatus.Approved) return 'success'
  if (status === JSATaskStatus.Expired) return 'error'
  
return 'default'
}

type Props = { status: JSATaskStatus; size?: 'small' | 'medium' }

const JSAStatusChip = ({ status, size = 'small' }: Props) => {
  const t = useRiskTranslations()
  const label = t?.enums?.jsaStatus?.[String(status)] ?? JSATaskStatus.getEnglishName(status)

  return (
    <Chip
      label={label}
      color={getStatusColor(status)}
      variant='tonal'
      size={size}
      sx={{ fontWeight: 600, letterSpacing: 0.2 }}
    />
  )
}

export default JSAStatusChip
