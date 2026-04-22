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
    </Box>
  )
}

export default DashboardReportTables
