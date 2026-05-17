import { Box, Typography, Grid } from '@mui/material'

import type { AuditDataType } from '@/services/operations-safety-services/audits/types'

interface AuditReportDetailsProps {
  audit: AuditDataType
  locale?: string
}

const AuditReportDetails = ({ audit, locale = 'en' }: AuditReportDetailsProps) => {
  const isRtl = locale === 'ar'

  return (
    <Box sx={{ mb: 6 }}>
      <Typography
        variant='h6'
        sx={{
          mb: 2,
          fontWeight: 700,
          color: '#000000',
          borderLeft: isRtl ? 0 : '4px solid',
          borderRight: isRtl ? '4px solid' : 0,
          borderColor: '#1976d2',
          pl: isRtl ? 0 : 2,
          pr: isRtl ? 2 : 0
        }}
      >
        {isRtl ? 'تفاصيل المراجعة' : 'Audit Details'}
      </Typography>

      <Grid container spacing={2}>
        <Grid size={6}>
          <Box sx={{ p: 2, bgcolor: '#f9f9f9', border: '1px solid #eeeeee' }}>
            <Typography
              variant='caption'
              display='block'
              sx={{ textTransform: 'uppercase', fontWeight: 700, mb: 0.5, color: '#666666' }}
            >
              {isRtl ? 'القسم' : 'Department'}
            </Typography>
            <Typography variant='body2' sx={{ fontWeight: 600, color: '#000000' }}>
              {isRtl ? audit.departmentNameAr || audit.departmentName : audit.departmentName}
            </Typography>
          </Box>
        </Grid>
        <Grid size={6}>
          <Box sx={{ p: 2, bgcolor: '#f9f9f9', border: '1px solid #eeeeee' }}>
            <Typography
              variant='caption'
              display='block'
              sx={{ textTransform: 'uppercase', fontWeight: 700, mb: 0.5, color: '#666666' }}
            >
              {isRtl ? 'المراجعين' : 'Auditors'}
            </Typography>
            <Typography variant='body2' sx={{ fontWeight: 600, color: '#000000' }}>
              {[
                ...(audit.auditors || []).map(a => (isRtl ? a.nameAr || a.name : a.name)),
                ...(audit.externalAuditors || []).map(a => (isRtl ? a.nameAr || a.name : a.name))
              ].join(', ') || '-'}
            </Typography>
          </Box>
        </Grid>
        {audit.description && (
          <Grid  size={12}>
            <Box sx={{ p: 2, border: '1px solid #dddddd', mt: 1 }}>
              <Typography
                variant='caption'
                display='block'
                sx={{ textTransform: 'uppercase', fontWeight: 700, mb: 1, color: '#666666' }}
              >
                {isRtl ? 'الوصف' : 'Description'}
              </Typography>
              <Typography variant='body2' sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6, color: '#000000' }}>
                {isRtl ? audit.descriptionAr || audit.description : audit.description}
              </Typography>
            </Box>
          </Grid>
        )}
      </Grid>
    </Box>
  )
}

export default AuditReportDetails
