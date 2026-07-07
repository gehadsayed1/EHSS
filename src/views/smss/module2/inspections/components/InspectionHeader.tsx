import type { ReactNode } from 'react'

import { Typography, Box } from '@mui/material'
import { Form, InspectionPanel } from 'lucide-react'

import type { StatusBadge } from '@/components/detail'

import { DetailPageHeader } from '@/components/detail'

interface InspectionHeaderProps {
  data: any
  resolveTemplateName: (templateId: string, templateName: string) => string
  actions?: ReactNode
}

const getInspectionStatusBadge = (data: any): StatusBadge => {
  const colorMap: Record<string, 'primary' | 'secondary' | 'success' | 'error' | 'info' | 'warning'> = {
    completed: 'success',
    pending: 'warning',
    'in progress': 'info',
    cancelled: 'error',
    open: 'primary',
    closed: 'secondary',
    close: 'secondary'
  }

  const key = data.statusName?.toLowerCase() || ''

  return { label: data.statusNameAr || data.statusName || '', color: colorMap[key] || 'secondary' }
}

const InspectionHeader: React.FC<InspectionHeaderProps> = ({
  data,
  resolveTemplateName,
  actions
}) => {
  return (
    <DetailPageHeader
      title={data.inspectionNumber}
      subtitle={
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Form size={16} />
          <Typography variant='body2' color='text.secondary'>
            {resolveTemplateName(data.templateId, data.templateName)}
          </Typography>
        </Box>
      }
      status={getInspectionStatusBadge(data)}
      icon={<InspectionPanel size={24} style={{ color: 'white' }} />}
      actions={actions}
    />
  )
}

export default InspectionHeader
