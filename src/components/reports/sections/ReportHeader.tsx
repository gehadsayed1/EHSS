'use client'

import { Box, Typography, Divider } from '@mui/material'

import { format } from 'date-fns'

import type { IncidentDetails } from '@/types/incidents'
import useBase64Img from '@/hooks/companyDataModule/useBase64Img'

interface ReportHeaderProps {
  incident: IncidentDetails
  locale?: string
}

const ReportHeader = ({ incident, locale = 'en' }: ReportHeaderProps) => {
  const isRtl = locale === 'ar'
  const { base64: logoSrc } = useBase64Img()

  return (
    <Box sx={{ mb: 6 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <img src={logoSrc} alt='EHSS Logo' style={{ height: 125, width: 'auto' }} />
          <Divider
            orientation='vertical'
            flexItem
            sx={{ mx: 2, height: 40, borderRightWidth: 2, borderColor: '#1976d2' }}
          />
          <Box>
            <Typography variant='h5' sx={{ fontWeight: 800, color: '#1976d2', mb: 0.5 }}>
              {incident.incidentNumber}
            </Typography>
            <Typography variant='body2' sx={{ color: '#666666', fontWeight: 600 }}>
              {isRtl ? 'تقرير بلاغ حادث' : 'Incident Report'}
            </Typography>
          </Box>
        </Box>
        <Box sx={{ textAlign: isRtl ? 'left' : 'right' }}>
          <Typography variant='subtitle1' sx={{ fontWeight: 700, color: '#000000', mb: 0.5 }}>
            {incident.typeName}
          </Typography>
          <Box
            sx={{
              bgcolor: '#f5f5f5',
              px: 1.5,
              py: 0.2,
              borderRadius: 0,
              display: 'inline-block',
              fontWeight: 800,
              fontSize: '0.75rem',
              color: '#1976d2',
              border: '1px solid #1976d2'
            }}
          >
            {incident.statusName}
          </Box>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', gap: 4, mb: 2 }}>
        <Box>
          <Typography
            variant='caption'
            display='block'
            sx={{ textTransform: 'uppercase', fontWeight: 700, color: '#666666' }}
          >
            {isRtl ? 'التاريخ' : 'Date'}
          </Typography>
          <Typography variant='body2' sx={{ fontWeight: 600, color: '#000000' }}>
            {incident.incidentDateTime ? format(new Date(incident.incidentDateTime), 'dd/MM/yyyy HH:mm') : '-'}
          </Typography>
        </Box>
        <Box>
          <Typography
            variant='caption'
            display='block'
            sx={{ textTransform: 'uppercase', fontWeight: 700, color: '#666666' }}
          >
            {isRtl ? 'تم الإبلاغ بواسطة' : 'Reported By'}
          </Typography>
          <Typography variant='body2' sx={{ fontWeight: 600, color: '#000000' }}>
            {incident.reportedByName || '-'}
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ borderBottomWidth: 2, borderColor: '#1976d2', opacity: 0.2 }} />
    </Box>
  )
}

export default ReportHeader
