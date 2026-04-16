import { Chip } from '@mui/material'
import { JSATaskStatus } from '@/types/risk/enums'

const getStatusColor = (status: number): 'default' | 'success' | 'error' => {
  if (status === JSATaskStatus.Approved) return 'success'
  if (status === JSATaskStatus.Expired) return 'error'
  return 'default'
}

type Props = {
  status: JSATaskStatus
  size?: 'small' | 'medium'
}

const JSAStatusChip = ({ status, size = 'small' }: Props) => (
  <Chip
    label={JSATaskStatus.getEnglishName(status)}
    color={getStatusColor(status)}
    variant='tonal'
    size={size}
    sx={{ fontWeight: 600, letterSpacing: 0.2 }}
  />
)

export default JSAStatusChip
