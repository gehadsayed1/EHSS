import { Box, Grid, Typography } from '@mui/material'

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

  const injuryMetrics = [
    { label: isRtl ? 'إجمالي الإصابات' : 'Total Injuries', value: data.totalInjuries, color: '#FF4C51' },
    { label: isRtl ? 'خطيرة' : 'Serious', value: data.seriousInjuries, color: '#FF4560' },
    { label: isRtl ? 'بسيطة' : 'Minor', value: data.minorInjuries, color: '#FF9F43' },
    { label: isRtl ? 'وفيات' : 'Fatalities', value: data.fatalities, color: '#32475C' },
    { label: isRtl ? 'تنويم' : 'Hospitalizations', value: data.hospitalizations, color: '#8C57FF' },
    { label: isRtl ? 'إسعاف أولي' : 'First Aid', value: data.firstAidCases, color: '#28C76F' },
    { label: isRtl ? 'علاج طبي' : 'Medical Treatment', value: data.medicalTreatmentCases, color: '#00CFE8' },
    { label: isRtl ? 'موظفين' : 'Employee', value: data.employeeInjuries, color: '#FEB019' },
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

      {/* Injury Summary */}
      <Typography variant='h6' sx={{ mt: 6, mb: 3, fontWeight: 700, color: '#32475c', borderBottom: '1px solid #eee', pb: 1 }}>
        {isRtl ? 'ملخص الإصابات' : 'Injury Summary'}
      </Typography>
      <Grid container spacing={4}>
        {injuryMetrics.map((metric, index) => (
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
            {data.averageInjuriesPerIncident?.toFixed(2) || 0}
          </Typography>
          <Typography variant='body2' sx={{ fontWeight: 700, color: '#32475c' }}>
            {isRtl ? 'متوسط الإصابات/الحادث' : 'Avg. Injuries/Incident'}
          </Typography>
        </Box>
        <Box sx={{ flex: 1, p: 3, bgcolor: '#fff3e0', border: '1px solid #ffe0b2', textAlign: 'center' }}>
          <Typography variant='h3' sx={{ fontWeight: 800, color: '#e65100' }}>
            {data.seriousInjuryRate?.toFixed(1) || 0}%
          </Typography>
          <Typography variant='body2' sx={{ fontWeight: 700, color: '#e65100' }}>
            {isRtl ? 'معدل الإصابات الخطيرة' : 'Serious Injury Rate'}
          </Typography>
        </Box>
        <Box sx={{ flex: 1, p: 3, bgcolor: '#fce4ec', border: '1px solid #f8bbd0', textAlign: 'center' }}>
          <Typography variant='h3' sx={{ fontWeight: 800, color: '#c62828' }}>
            {data.nonEmployeeInjuries ?? 0}
          </Typography>
          <Typography variant='body2' sx={{ fontWeight: 700, color: '#c62828' }}>
            {isRtl ? 'إصابات غير موظفين' : 'Non-Employee'}
          </Typography>
        </Box>
      </Box>
    </Box>
  )
}

export default DashboardReportSummary
