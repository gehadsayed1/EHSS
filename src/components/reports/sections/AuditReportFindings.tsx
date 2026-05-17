import { Box, Typography, Table, TableBody, TableCell, TableHead, TableRow, Chip } from '@mui/material'
import type { AuditFinding } from '@/services/operations-safety-services/audits/types'

interface AuditReportFindingsProps {
  findings: AuditFinding[]
  locale?: string
}

const AuditReportFindings = ({ findings, locale = 'en' }: AuditReportFindingsProps) => {
  const isRtl = locale === 'ar'

  if (!findings || findings.length === 0) return null

  return (
    <Box sx={{ mb: 6 }}>
      <Typography variant='h6' sx={{ mb: 2, fontWeight: 700, color: '#000000', borderLeft: isRtl ? 0 : '4px solid', borderRight: isRtl ? '4px solid' : 0, borderColor: '#1976d2', pl: isRtl ? 0 : 2, pr: isRtl ? 2 : 0 }}>
        {isRtl ? 'المخالفات والنتائج' : 'Findings & Observations'}
      </Typography>

      <Table sx={{ border: '1px solid #eeeeee' }}>
        <TableHead>
          <TableRow sx={{ bgcolor: '#f5f5f5' }}>
            <TableCell sx={{ fontWeight: 700, width: '40%' }}>{isRtl ? 'المخالفة' : 'Finding'}</TableCell>
            <TableCell sx={{ fontWeight: 700, width: '20%' }}>{isRtl ? 'المسؤول' : 'Assignee'}</TableCell>
            <TableCell sx={{ fontWeight: 700, width: '20%' }}>{isRtl ? 'الموعد النهائي' : 'Due Date'}</TableCell>
            <TableCell sx={{ fontWeight: 700, width: '20%' }}>{isRtl ? 'الحالة' : 'Status'}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {findings.map((finding, index) => (
            <TableRow key={finding.id || index}>
              <TableCell>
                <Typography variant='body2' fontWeight={600} sx={{ mb: 0.5 }}>
                  {isRtl ? (finding.findingAr || finding.finding) : finding.finding}
                </Typography>
                {finding.recommendation && (
                  <Typography variant='caption' color='text.secondary' display='block'>
                    <strong>{isRtl ? 'التوصية: ' : 'Rec: '}</strong>
                    {isRtl ? (finding.recommendationAr || finding.recommendation) : finding.recommendation}
                  </Typography>
                )}
              </TableCell>
              <TableCell>
                <Typography variant='caption'>
                  {finding.assignedToUserName || finding.assignedToDepartmentName || '-'}
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant='caption'>
                  {finding.dueDate ? new Date(finding.dueDate).toLocaleDateString(isRtl ? 'ar-EG' : 'en-US') : '-'}
                </Typography>
              </TableCell>
              <TableCell>
                 <Box sx={{
                  display: 'inline-block',
                  px: 1,
                  py: 0.25,
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  bgcolor: finding.statusName === 'Completed' ? '#e8f5e9' : '#fff3e0',
                  color: finding.statusName === 'Completed' ? '#2e7d32' : '#ed6c02',
                  border: '1px solid currentColor',
                  borderRadius: 0
                }}>
                  {finding.statusName}
                </Box>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  )
}

export default AuditReportFindings
