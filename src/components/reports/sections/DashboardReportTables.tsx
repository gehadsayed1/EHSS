import { Box, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material'

import type { IncidentStatistics } from '@/types/incidents'

interface DashboardReportTablesProps {
  data: IncidentStatistics
  locale?: string
  getStatusLabel: (key: string) => string
  getTypeLabel: (key: string) => string
  getCauseLabel: (key: string) => string
}

const DashboardReportTables = ({ data, locale = 'en', getStatusLabel, getTypeLabel, getCauseLabel }: DashboardReportTablesProps) => {
  const isRtl = locale === 'ar'

  const statusData = Object.entries(data.incidentsByStatus || {}).map(([key, value]) => ({
    label: getStatusLabel(key),
    value
  }))

  const typeData = Object.entries(data.incidentsByType || {}).map(([key, value]) => ({
    label: getTypeLabel(key),
    value
  }))

  const causeData = Object.entries(data.incidentsByCause || {}).map(([key, value]) => ({
    label: getCauseLabel(key),
    value
  }))

  return (
    <Box>
      {/* Status Table */}
      <Box sx={{ mb: 6 }}>
        <Typography variant='subtitle1' sx={{ mb: 2, fontWeight: 700, color: '#32475c' }}>
          {isRtl ? 'الحوادث حسب الحالة' : 'Incidents by Status'}
        </Typography>
        <Table sx={{ border: '1px solid #eee' }}>
          <TableHead sx={{ bgcolor: '#f5f5f5' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>{isRtl ? 'الحالة' : 'Status'}</TableCell>
              <TableCell sx={{ fontWeight: 700 }} align='center'>{isRtl ? 'العدد' : 'Count'}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {statusData.map((item, idx) => (
              <TableRow key={idx}>
                <TableCell>{item.label}</TableCell>
                <TableCell align='center' sx={{ fontWeight: 700 }}>{item.value}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>

      {/* Type Table */}
      <Box sx={{ mb: 6 }}>
        <Typography variant='subtitle1' sx={{ mb: 2, fontWeight: 700, color: '#32475c' }}>
          {isRtl ? 'توزيع أنواع الحوادث' : 'Incident Type Distribution'}
        </Typography>
        <Table sx={{ border: '1px solid #eee' }}>
          <TableHead sx={{ bgcolor: '#f5f5f5' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>{isRtl ? 'النوع' : 'Type'}</TableCell>
              <TableCell sx={{ fontWeight: 700 }} align='center'>{isRtl ? 'العدد' : 'Count'}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {typeData.map((item, idx) => (
              <TableRow key={idx}>
                <TableCell>{item.label}</TableCell>
                <TableCell align='center' sx={{ fontWeight: 700 }}>{item.value}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>

      {/* Cause Table */}
      <Box sx={{ mb: 6 }}>
        <Typography variant='subtitle1' sx={{ mb: 2, fontWeight: 700, color: '#32475c' }}>
          {isRtl ? 'الأسباب الأكثر شيوعاً' : 'Most Frequent Causes'}
        </Typography>
        <Table sx={{ border: '1px solid #eee' }}>
          <TableHead sx={{ bgcolor: '#f5f5f5' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>{isRtl ? 'السبب' : 'Cause'}</TableCell>
              <TableCell sx={{ fontWeight: 700 }} align='center'>{isRtl ? 'التكرار' : 'Frequency'}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {causeData.map((item, idx) => (
              <TableRow key={idx}>
                <TableCell>{item.label}</TableCell>
                <TableCell align='center' sx={{ fontWeight: 700 }}>{item.value}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>

      {/* Injury Summary Metrics */}
      <Box sx={{ mb: 6 }}>
        <Typography variant='subtitle1' sx={{ mb: 2, fontWeight: 700, color: '#32475c' }}>
          {isRtl ? 'ملخص الإصابات' : 'Injury Summary'}
        </Typography>
        <Table sx={{ border: '1px solid #eee' }}>
          <TableHead sx={{ bgcolor: '#f5f5f5' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>{isRtl ? 'المؤشر' : 'Metric'}</TableCell>
              <TableCell sx={{ fontWeight: 700 }} align='center'>{isRtl ? 'القيمة' : 'Value'}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow><TableCell>{isRtl ? 'إجمالي الإصابات' : 'Total Injuries'}</TableCell><TableCell align='center' sx={{ fontWeight: 700 }}>{data.totalInjuries}</TableCell></TableRow>
            <TableRow><TableCell>{isRtl ? 'إصابات خطيرة' : 'Serious Injuries'}</TableCell><TableCell align='center' sx={{ fontWeight: 700 }}>{data.seriousInjuries}</TableCell></TableRow>
            <TableRow><TableCell>{isRtl ? 'إصابات بسيطة' : 'Minor Injuries'}</TableCell><TableCell align='center' sx={{ fontWeight: 700 }}>{data.minorInjuries}</TableCell></TableRow>
            <TableRow><TableCell>{isRtl ? 'وفيات' : 'Fatalities'}</TableCell><TableCell align='center' sx={{ fontWeight: 700 }}>{data.fatalities}</TableCell></TableRow>
            <TableRow><TableCell>{isRtl ? 'تنويم' : 'Hospitalizations'}</TableCell><TableCell align='center' sx={{ fontWeight: 700 }}>{data.hospitalizations}</TableCell></TableRow>
            <TableRow><TableCell>{isRtl ? 'متوسط الإصابات/الحادث' : 'Avg. Injuries/Incident'}</TableCell><TableCell align='center' sx={{ fontWeight: 700 }}>{data.averageInjuriesPerIncident?.toFixed(2)}</TableCell></TableRow>
            <TableRow><TableCell>{isRtl ? 'معدل الإصابات الخطيرة' : 'Serious Injury Rate'}</TableCell><TableCell align='center' sx={{ fontWeight: 700 }}>{data.seriousInjuryRate?.toFixed(1)}%</TableCell></TableRow>
          </TableBody>
        </Table>
      </Box>

      {/* Injury by Health Status Table */}
      {data.injuriesByHealthStatus && Object.keys(data.injuriesByHealthStatus).length > 0 && (
        <Box sx={{ mb: 6 }}>
          <Typography variant='subtitle1' sx={{ mb: 2, fontWeight: 700, color: '#32475c' }}>
            {isRtl ? 'الإصابات حسب الحالة الصحية' : 'Injuries by Health Status'}
          </Typography>
          <Table sx={{ border: '1px solid #eee' }}>
            <TableHead sx={{ bgcolor: '#f5f5f5' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>{isRtl ? 'الحالة' : 'Status'}</TableCell>
                <TableCell sx={{ fontWeight: 700 }} align='center'>{isRtl ? 'العدد' : 'Count'}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {Object.entries(data.injuriesByHealthStatus).map(([key, value], idx) => (
                <TableRow key={idx}>
                  <TableCell>{key}</TableCell>
                  <TableCell align='center' sx={{ fontWeight: 700 }}>{value}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      )}

      {/* Injury by Type Table */}
      {data.injuriesByType && Object.keys(data.injuriesByType).length > 0 && (
        <Box sx={{ mb: 6 }}>
          <Typography variant='subtitle1' sx={{ mb: 2, fontWeight: 700, color: '#32475c' }}>
            {isRtl ? 'الإصابات حسب النوع' : 'Injuries by Type'}
          </Typography>
          <Table sx={{ border: '1px solid #eee' }}>
            <TableHead sx={{ bgcolor: '#f5f5f5' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>{isRtl ? 'النوع' : 'Type'}</TableCell>
                <TableCell sx={{ fontWeight: 700 }} align='center'>{isRtl ? 'العدد' : 'Count'}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {Object.entries(data.injuriesByType).map(([key, value], idx) => (
                <TableRow key={idx}>
                  <TableCell>{key}</TableCell>
                  <TableCell align='center' sx={{ fontWeight: 700 }}>{value}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      )}

      {/* Injury by First Aid Type Table */}
      {data.injuriesByFirstAidType && Object.keys(data.injuriesByFirstAidType).length > 0 && (
        <Box sx={{ mb: 6 }}>
          <Typography variant='subtitle1' sx={{ mb: 2, fontWeight: 700, color: '#32475c' }}>
            {isRtl ? 'الإصابات حسب نوع الإسعاف' : 'Injuries by First Aid Type'}
          </Typography>
          <Table sx={{ border: '1px solid #eee' }}>
            <TableHead sx={{ bgcolor: '#f5f5f5' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>{isRtl ? 'النوع' : 'Type'}</TableCell>
                <TableCell sx={{ fontWeight: 700 }} align='center'>{isRtl ? 'العدد' : 'Count'}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {Object.entries(data.injuriesByFirstAidType).map(([key, value], idx) => (
                <TableRow key={idx}>
                  <TableCell>{key}</TableCell>
                  <TableCell align='center' sx={{ fontWeight: 700 }}>{value}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      )}

      {/* Top Injury Types Table */}
      {data.topInjuryTypes && Object.keys(data.topInjuryTypes).length > 0 && (
        <Box sx={{ mb: 6 }}>
          <Typography variant='subtitle1' sx={{ mb: 2, fontWeight: 700, color: '#32475c' }}>
            {isRtl ? 'أكثر أنواع الإصابات' : 'Top Injury Types'}
          </Typography>
          <Table sx={{ border: '1px solid #eee' }}>
            <TableHead sx={{ bgcolor: '#f5f5f5' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>{isRtl ? 'النوع' : 'Type'}</TableCell>
                <TableCell sx={{ fontWeight: 700 }} align='center'>{isRtl ? 'العدد' : 'Count'}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {Object.entries(data.topInjuryTypes).map(([key, value], idx) => (
                <TableRow key={idx}>
                  <TableCell>{key}</TableCell>
                  <TableCell align='center' sx={{ fontWeight: 700 }}>{value}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      )}
    </Box>
  )
}

export default DashboardReportTables
