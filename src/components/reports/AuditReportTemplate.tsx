import { Box, Typography, Divider } from '@mui/material'
import type { AuditDataType, AuditFinding } from '@/services/operations-safety-services/audits/types'
import AuditReportHeader from './sections/AuditReportHeader'
import AuditReportDetails from './sections/AuditReportDetails'
import AuditReportFindings from './sections/AuditReportFindings'

interface AuditReportTemplateProps {
  data: AuditDataType | null
  findings: AuditFinding[]
  locale?: string
}

const AuditReportTemplate = ({ data, findings, locale = 'en' }: AuditReportTemplateProps) => {
  if (!data) return null

  const isRtl = locale === 'ar'

  return (
    <Box
      id='audit-report-root'
      dir={isRtl ? 'rtl' : 'ltr'}
      sx={{
        p: 8,
        bgcolor: '#ffffff',
        minHeight: '297mm', // A4 Height
        width: '210mm', // A4 Width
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
          #audit-report-root * {
            border-radius: 0 !important;
            letter-spacing: 0 !important;
            text-rendering: optimizeLegibility !important;
            font-variant-ligatures: common-ligatures !important;
          }
          #audit-report-root, 
          #audit-report-root .MuiPaper-root, 
          #audit-report-root .MuiTable-root,
          #audit-report-root .MuiTableBody-root,
          #audit-report-root .MuiTableRow-root,
          #audit-report-root .MuiTableCell-root {
            background-color: #ffffff !important;
            color: #000000 !important;
          }
          #audit-report-root .MuiTableHead-root,
          #audit-report-root .MuiTableHead-root .MuiTableCell-root,
          #audit-report-root .MuiTableHead-root .MuiTableRow-root {
            background-color: #f5f5f5 !important;
            color: #000000 !important;
          }
          table, tr, td, th {
            border-radius: 0 !important;
          }
        `}
      </style>

      {/* Header Section */}
      <AuditReportHeader audit={data} locale={locale} />

      {/* Details Section */}
      <AuditReportDetails audit={data} locale={locale} />

      {/* Findings Section */}
      <AuditReportFindings findings={findings} locale={locale} />

      {/* Footer */}
      <Box sx={{ mt: 'auto', pt: 4 }}>
        <Divider sx={{ mb: 2 }} />
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant='caption' sx={{ color: '#999999' }}>
            {isRtl ? 'تم إنشاؤه في: ' : 'Generated on: '} {new Date().toLocaleString()}
          </Typography>
          <Typography variant='caption' sx={{ color: '#999999' }}>
            EHSS Management System — Audit Module
          </Typography>
        </Box>
      </Box>
    </Box>
  )
}

export default AuditReportTemplate
