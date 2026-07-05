'use client'

import { Box, Typography, Divider } from '@mui/material'

import useBase64Img from '@/hooks/companyDataModule/useBase64Img'

interface DashboardReportHeaderProps {
  locale?: string
}

const DashboardReportHeader = ({ locale = 'en' }: DashboardReportHeaderProps) => {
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
            sx={{ mx: 2, height: 40, borderRightWidth: 2, borderColor: '#32475c' }}
          />
          <Box>
            <Typography variant='h5' sx={{ fontWeight: 800, color: '#32475c', mb: 0.5 }}>
              EHSS
            </Typography>
            <Typography variant='body2' sx={{ color: '#666666', fontWeight: 600 }}>
              {isRtl ? 'إحصائيات نظام إدارة البيئة والصحة والسلامة' : 'EHSS Management System Statistics'}
            </Typography>
          </Box>
        </Box>
        <Box sx={{ textAlign: isRtl ? 'left' : 'right' }}>
          <Typography variant='subtitle1' sx={{ fontWeight: 700, color: '#000000', mb: 0.5 }}>
            {isRtl ? 'تقرير إحصائيات الحوادث' : 'Incident Statistics Report'}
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
              color: '#32475c',
              border: '1px solid #32475c'
            }}
          >
            {new Date().toLocaleDateString(isRtl ? 'ar-EG' : 'en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </Box>
        </Box>
      </Box>
      <Divider sx={{ borderBottomWidth: 2, borderColor: '#32475c', opacity: 0.2 }} />
    </Box>
  )
}

export default DashboardReportHeader
