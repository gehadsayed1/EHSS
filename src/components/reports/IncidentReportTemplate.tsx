import { Box, Container, Typography, Divider } from '@mui/material'

import type { IncidentReportData } from '@/types/incidents/report'
import ReportHeader from './sections/ReportHeader'
import ReportDetails from './sections/ReportDetails'
import ReportWitnesses from './sections/ReportWitnesses'
import ReportInjuries from './sections/ReportInjuries'
import ReportInvestigation from './sections/ReportInvestigation'
import ReportCorrectiveActions from './sections/ReportCorrectiveActions'

interface IncidentReportTemplateProps {
  data: IncidentReportData | null
  locale?: string
  exportSection?: string // 'all', 'injuries', 'witnesses', 'causes', 'corrective-actions', 'investigations'
}

const IncidentReportTemplate = ({ data, locale = 'en', exportSection = 'all' }: IncidentReportTemplateProps) => {
  if (!data) return null

  const isRtl = locale === 'ar'

  const showAll = !exportSection || exportSection === 'all'

  return (
    <Box
      id='incident-report-root'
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
          #incident-report-root * {
            border-radius: 0 !important;
            letter-spacing: 0 !important;
            text-rendering: optimizeLegibility !important;
            font-variant-ligatures: common-ligatures !important;
          }
          #incident-report-root, 
          #incident-report-root .MuiPaper-root, 
          #incident-report-root .MuiTable-root,
          #incident-report-root .MuiTableBody-root,
          #incident-report-root .MuiTableRow-root,
          #incident-report-root .MuiTableCell-root {
            background-color: #ffffff !important;
            color: #000000 !important;
          }
          #incident-report-root .MuiTableHead-root,
          #incident-report-root .MuiTableHead-root .MuiTableCell-root,
          #incident-report-root .MuiTableHead-root .MuiTableRow-root {
            background-color: #f5f5f5 !important;
            color: #000000 !important;
          }
          table, tr, td, th {
            border-radius: 0 !important;
          }
        `}
      </style>

      {/* Header Section */}
      <ReportHeader incident={data.incident} locale={locale} />

      {/* Details Section */}
      {(showAll || exportSection === 'details' || exportSection === 'overview') && (
        <ReportDetails incident={data.incident} locale={locale} />
      )}

      {/* Witnesses Section */}
      {(showAll || exportSection === 'witnesses') && (
        <ReportWitnesses 
          witnesses={data.witnesses?.length > 0 ? data.witnesses : (data.incident as any).witnesses || []} 
          locale={locale} 
        />
      )}

      {/* Injuries Section */}
      {(showAll || exportSection === 'injuries') && (
        <ReportInjuries 
          injuries={data.injuries?.length > 0 ? data.injuries : (data.incident as any).injuries || []} 
          locale={locale} 
        />
      )}

      {/* Investigation Section (Includes RCA) */}
      {(showAll || exportSection === 'investigations' || exportSection === 'causes') && (
        <ReportInvestigation 
          investigation={data.investigation || (data.incident as any).investigation} 
          locale={locale} 
        />
      )}

      {/* Corrective Actions Section */}
      {(showAll || exportSection === 'corrective-actions') && (
        <ReportCorrectiveActions 
          actions={data.correctiveActions?.length > 0 ? data.correctiveActions : (data.incident as any).correctiveActions || []} 
          locale={locale} 
        />
      )}

      {/* Footer */}
      <Box sx={{ mt: 'auto', pt: 4 }}>
        <Divider sx={{ mb: 2 }} />
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant='caption' sx={{ color: '#999999' }}>
            {isRtl ? 'تم إنشاؤه في: ' : 'Generated on: '} {new Date().toLocaleString()}
          </Typography>
          <Typography variant='caption' sx={{ color: '#999999' }}>
            EHSS Management System
          </Typography>
        </Box>
      </Box>
    </Box>
  )
}

export default IncidentReportTemplate
