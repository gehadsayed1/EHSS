import { Box, Typography, Grid, Chip } from '@mui/material'

import type { InvestigationDetails } from '@/types/incidents/investigation'

interface ReportInvestigationProps {
  investigation?: InvestigationDetails | null
  locale?: string
}

const ReportInvestigation = ({ investigation, locale = 'en' }: ReportInvestigationProps) => {
  const isRtl = locale === 'ar'

  const hasData = !!investigation

  return (
    <Box sx={{ mb: 6 }}>
      <Typography variant='h6' sx={{ mb: 2, fontWeight: 700, color: '#000000', borderLeft: isRtl ? 0 : '4px solid', borderRight: isRtl ? '4px solid' : 0, borderColor: '#1976d2', pl: isRtl ? 0 : 2, pr: isRtl ? 2 : 0 }}>
        {isRtl ? 'نتائج التحقيق' : 'Investigation Results'}
      </Typography>

      {hasData ? (
        <Grid container spacing={3}>
          <Grid size={12}>
            <Box sx={{ p: 2, border: '1px solid', borderColor: '#dddddd', borderRadius: 0 }}>
              <Typography variant='caption' display='block' sx={{ textTransform: 'uppercase', fontWeight: 700, mb: 1, color: '#666666' }}>
                {isRtl ? 'الأسباب الجذرية' : 'Root Causes'}
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {investigation.rootCauseAnalysis?.map((cause: any, idx: number) => (
                  <Chip 
                    key={idx} 
                    label={isRtl ? (cause.rootCauseAr || cause.rootCause) : cause.rootCause} 
                    size='small' 
                    sx={{ borderRadius: 0, color: '#000000', borderColor: '#dddddd' }} 
                    variant='outlined' 
                  />
                )) || '-'}
              </Box>
            </Box>
          </Grid>

          <Grid  size={12}>
            <Box sx={{ p: 2, bgcolor: '#f5f5f5', borderRadius: 0, border: '1px solid #eeeeee' }}>
              <Typography variant='caption' display='block' sx={{ textTransform: 'uppercase', fontWeight: 700, mb: 1, color: '#666666' }}>
                {isRtl ? 'فريق التحقيق' : 'Investigation Team'}
              </Typography>
              <Typography variant='body2' sx={{ color: '#000000' }}>
                {investigation.teamMembers?.map((m: any) => m.name).join(', ') || '-'}
              </Typography>
            </Box>
          </Grid>
        </Grid>
      ) : (
        <Box sx={{ p: 3, border: '1px dashed #dddddd', textAlign: 'center', color: '#999999' }}>
          {isRtl ? 'لا يوجد تحقيق مسجل لهذا الحادث' : 'No investigation recorded for this incident'}
        </Box>
      )}
    </Box>
  )
}

export default ReportInvestigation
