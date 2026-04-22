import { Box, Divider, Typography } from '@mui/material'
import type { IncidentStatistics } from '@/types/incidents'
import DashboardReportHeader from './sections/DashboardReportHeader'
import DashboardReportSummary from './sections/DashboardReportSummary'
import DashboardReportTables from './sections/DashboardReportTables'

interface DashboardReportTemplateProps {
  data: IncidentStatistics | null
  locale?: string
  getStatusLabel: (key: string) => string
  getTypeLabel: (key: string) => string
  getCauseLabel: (key: string) => string
}

const DashboardReportTemplate = ({ 
  data, 
  locale = 'en', 
  getStatusLabel, 
  getTypeLabel, 
  getCauseLabel 
}: DashboardReportTemplateProps) => {
  if (!data) return null

  const isRtl = locale === 'ar'

  return (
    <Box
      id='dashboard-report-root'
      dir={isRtl ? 'rtl' : 'ltr'}
      sx={{
        p: 8,
        bgcolor: '#ffffff',
        minHeight: '297mm',
        width: '210mm',
        color: '#000000',
        fontFamily: 'Arial, sans-serif !important',
        borderRadius: 0,
        position: 'relative',
        '& *': {
          borderRadius: '0 !important',
          letterSpacing: '0 !important',
          wordSpacing: 'normal !important',
          textRendering: 'optimizeLegibility !important',
          fontFamily: 'Arial, sans-serif !important'
        }
      }}
    >
      <style>
        {`
          #dashboard-report-root * {
            border-radius: 0 !important;
            letter-spacing: 0 !important;
            text-rendering: optimizeLegibility !important;
          }
          #dashboard-report-root, 
          #dashboard-report-root .MuiPaper-root, 
          #dashboard-report-root .MuiTable-root,
          #dashboard-report-root .MuiTableBody-root,
          #dashboard-report-root .MuiTableRow-root,
          #dashboard-report-root .MuiTableCell-root {
            background-color: #ffffff !important;
            color: #000000 !important;
          }
        `}
      </style>

      {/* Header */}
      <DashboardReportHeader locale={locale} />

      {/* Summary Metrics */}
      <DashboardReportSummary data={data} locale={locale} />

      {/* Data Tables */}
      <DashboardReportTables 
        data={data} 
        locale={locale} 
        getStatusLabel={getStatusLabel}
        getTypeLabel={getTypeLabel}
        getCauseLabel={getCauseLabel}
      />

      {/* Footer */}
      <Box sx={{ mt: 'auto', pt: 4 }}>
        <Divider sx={{ mb: 2 }} />
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant='caption' sx={{ color: '#999999' }}>
            {isRtl ? 'تم إنشاؤه في: ' : 'Generated on: '} {new Date().toLocaleString(isRtl ? 'ar-EG' : 'en-US')}
          </Typography>
          <Typography variant='caption' sx={{ color: '#999999' }}>
            EHSS Management System
          </Typography>
        </Box>
      </Box>
    </Box>
  )
}

export default DashboardReportTemplate
