import { Box, Typography, Grid } from '@mui/material'

import type { IncidentDetails } from '@/types/incidents'

interface ReportDetailsProps {
  incident: IncidentDetails
  locale?: string
}

const ReportDetails = ({ incident, locale = 'en' }: ReportDetailsProps) => {
  const isRtl = locale === 'ar'

  return (
    <Box sx={{ mb: 6 }}>
      <Typography variant='h6' sx={{ mb: 2, fontWeight: 700, color: '#000000', borderLeft: isRtl ? 0 : '4px solid', borderRight: isRtl ? '4px solid' : 0, borderColor: '#1976d2', pl: isRtl ? 0 : 2, pr: isRtl ? 2 : 0 }}>
        {isRtl ? 'تفاصيل البلاغ' : 'Incident Details'}
      </Typography>

      <Grid container spacing={4}>
        <Grid  size={12}>
          <Box sx={{ p: 2, bgcolor: '#f5f5f5', borderRadius: 0, border: '1px solid #eeeeee' }}>
            <Typography variant='caption' display='block' sx={{ textTransform: 'uppercase', fontWeight: 700, mb: 1, color: '#666666' }}>
              {isRtl ? 'الموقع' : 'Location'}
            </Typography>
            <Typography variant='body1' sx={{ fontWeight: 600, color: '#000000' }}>
              {isRtl ? (incident.locationAr || incident.location) : incident.location}
            </Typography>
          </Box>
        </Grid>

        <Grid  size={12}>
          <Box sx={{ p: 2, border: '1px solid', borderColor: '#dddddd', borderRadius: 0 }}>
            <Typography variant='caption' display='block' sx={{ textTransform: 'uppercase', fontWeight: 700, mb: 1, color: '#666666' }}>
              {isRtl ? 'الوصف' : 'Description'}
            </Typography>
            <Typography variant='body1' sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6, color: '#000000' }}>
              {isRtl ? (incident.descriptionAr || incident.description) : incident.description}
            </Typography>
          </Box>
        </Grid>

        {(incident.recoveryAction || incident.recoveryActionAr) && (
          <Grid size={12}>
            <Box sx={{ p: 2, border: '1px solid', borderColor: '#dddddd', borderRadius: 0, mt: 2 }}>
              <Typography variant='caption' display='block' sx={{ textTransform: 'uppercase', fontWeight: 700, mb: 1, color: '#666666' }}>
                {isRtl ? 'إجراءات التعافي' : 'Recovery Action'}
              </Typography>
              <Typography variant='body1' sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6, color: '#000000' }}>
                {isRtl ? (incident.recoveryActionAr || incident.recoveryAction) : incident.recoveryAction}
              </Typography>
            </Box>
          </Grid>
        )}
      </Grid>
    </Box>
  )
}

export default ReportDetails
