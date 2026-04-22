import { Box, Grid, Typography, Paper } from '@mui/material'
import type { IncidentStatistics } from '@/types/incidents'

interface DashboardReportSummaryProps {
  data: IncidentStatistics
  locale?: string
}

const DashboardReportSummary = ({ data, locale = 'en' }: DashboardReportSummaryProps) => {
  const isRtl = locale === 'ar'

  const metrics = [
    { label: isRtl ? 'إجمالي الحوادث' : 'Total Incidents', value: data.totalIncidents, color: '#32475C' },
    { label: isRtl ? 'مفتوح' : 'Open', value: data.openIncidents, color: '#FF9F43' },
    { label: isRtl ? 'تحت التحقيق' : 'Under Investigation', value: data.underInvestigation, color: '#00CFE8' },
    { label: isRtl ? 'مغلق' : 'Closed', value: data.closedIncidents, color: '#28C76F' },
    { label: isRtl ? 'حوادث بإصابة' : 'Accidents (Injury)', value: data.accidents, color: '#FF4C51' },
    { label: isRtl ? 'حوادث وشيكة' : 'Near Misses', value: data.nearMisses, color: '#FF9F43' },
    { label: isRtl ? 'التحقيقات النشطة' : 'Open Investigations', value: data.investigationsOpen, color: '#8C57FF' },
    { label: isRtl ? 'إجراءات معلقة' : 'Pending Actions', value: data.correctiveActionsOpen, color: '#00BAD1' },
  ]

  return (
    <Box sx={{ mb: 6 }}>
      <Typography variant='h6' sx={{ mb: 3, fontWeight: 700, color: '#32475c', borderBottom: '1px solid #eee', pb: 1 }}>
        {isRtl ? 'ملخص الإحصائيات' : 'Statistics Summary'}
      </Typography>
      <Grid container spacing={4}>
        {metrics.map((metric, index) => (
          <Grid size={{ xs: 3 }} key={index}>
            <Box sx={{ 
              p: 2, 
              border: '1px solid #e0e0e0', 
              textAlign: 'center',
              bgcolor: '#fafafa'
            }}>
              <Typography variant='h4' sx={{ color: metric.color, fontWeight: 800, mb: 0.5 }}>
                {metric.value}
              </Typography>
              <Typography variant='caption' sx={{ fontWeight: 700, color: '#666', textTransform: 'uppercase' }}>
                {metric.label}
              </Typography>
            </Box>
          </Grid>
        ))}
      </Grid>

      <Box sx={{ mt: 4, display: 'flex', gap: 4 }}>
        <Box sx={{ flex: 1, p: 3, bgcolor: '#f0f4f8', border: '1px solid #d1d9e6', textAlign: 'center' }}>
          <Typography variant='h3' sx={{ fontWeight: 800, color: '#32475c' }}>
            {data.investigationRate?.toFixed(1) || 0}%
          </Typography>
          <Typography variant='body2' sx={{ fontWeight: 700, color: '#32475c' }}>
            {isRtl ? 'معدل التحقيق جاري' : 'Investigation Rate'}
          </Typography>
        </Box>
        <Box sx={{ flex: 1, p: 3, bgcolor: '#e8f5e9', border: '1px solid #c8e6c9', textAlign: 'center' }}>
          <Typography variant='h3' sx={{ fontWeight: 800, color: '#2e7d32' }}>
            {data.averageClosureDays?.toFixed(1) || 0}
          </Typography>
          <Typography variant='body2' sx={{ fontWeight: 700, color: '#2e7d32' }}>
            {isRtl ? 'متوسط أيام الإغلاق' : 'Avg. Closure Days'}
          </Typography>
        </Box>
      </Box>
    </Box>
  )
}

export default DashboardReportSummary
