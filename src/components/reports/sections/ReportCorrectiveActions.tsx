import { Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from '@mui/material'

import type { CorrectiveAction } from '@/types/incidents/capa'

interface ReportCorrectiveActionsProps {
  actions: CorrectiveAction[]
  locale?: string
}

const ReportCorrectiveActions = ({ actions, locale = 'en' }: ReportCorrectiveActionsProps) => {
  const isRtl = locale === 'ar'
  const hasData = actions && actions.length > 0

  const getStatusLabel = (status: any) => {
    const s = typeof status === 'number' ? status : parseInt(status)

    if (isNaN(s)) return isRtl ? 'غير محدد' : 'Unspecified'

    switch (s) {
      case 4: return isRtl ? 'مكتمل' : 'Completed'
      case 2: return isRtl ? 'قيد التنفيذ' : 'In Progress'
      case 3: return isRtl ? 'بانتظار الموافقة' : 'Waiting Approval'
      case 0:
      case 1: return isRtl ? 'جديد' : 'New'
      default: return isRtl ? 'غير محدد' : 'Unspecified'
    }
  }

  const getStatusColor = (status: any) => {
    const s = typeof status === 'number' ? status : parseInt(status)

    switch (s) {
      case 4: return { bg: '#e8f5e9', text: '#2e7d32', border: '#a5d6a7' }
      case 2: return { bg: '#fff3e0', text: '#ed6c02', border: '#ffcc80' }
      case 3: return { bg: '#e3f2fd', text: '#1976d2', border: '#bbdefb' }
      default: return { bg: '#f5f5f5', text: '#616161', border: '#dddddd' }
    }
  }

  return (
    <Box sx={{ mb: 6 }}>
      <Typography variant='h6' sx={{ mb: 2, fontWeight: 700, color: '#000000', borderLeft: isRtl ? 0 : '4px solid', borderRight: isRtl ? '4px solid' : 0, borderColor: '#1976d2', pl: isRtl ? 0 : 2, pr: isRtl ? 2 : 0 }}>
        {isRtl ? 'الإجراءات التصحيحية' : 'Corrective Actions'}
      </Typography>

      <TableContainer component={Paper} variant='outlined' sx={{ borderRadius: 0, bgcolor: '#ffffff !important', border: '1px solid #dddddd' }}>
        <Table size='small' sx={{ '& .MuiTableCell-root': { borderColor: '#dddddd !important', color: '#000000 !important' }, bgcolor: '#ffffff !important' }}>
          <TableHead sx={{ bgcolor: '#f5f5f5 !important' }}>
            <TableRow sx={{ bgcolor: '#f5f5f5 !important' }}>
              <TableCell sx={{ fontWeight: 800, color: '#000000 !important', whiteSpace: 'nowrap' }}>{isRtl ? 'الوصف' : 'Description'}</TableCell>
              <TableCell sx={{ fontWeight: 800, color: '#000000 !important', whiteSpace: 'nowrap' }}>{isRtl ? 'المسؤول' : 'Assigned To'}</TableCell>
              <TableCell sx={{ fontWeight: 800, color: '#000000 !important', whiteSpace: 'nowrap' }}>{isRtl ? 'تاريخ الاستحقاق' : 'Due Date'}</TableCell>
              <TableCell sx={{ fontWeight: 800, color: '#000000 !important', whiteSpace: 'nowrap', width: '100px' }}>{isRtl ? 'الحالة' : 'Status'}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody sx={{ bgcolor: '#ffffff !important' }}>
            {hasData ? (
              actions.map((action, index) => {
                console.log('Action data:', action)
                const statusColors = getStatusColor(action.status)
                const statusText = action.statusName?.trim() || getStatusLabel(action.status)
                const debugInfo = `(S:${action.status}, SN:${action.statusName})`

                return (
                  <TableRow key={index} sx={{ bgcolor: '#ffffff !important' }}>
                    <TableCell sx={{ color: '#000000 !important' }}>{action.description}</TableCell>
                    <TableCell sx={{ color: '#000000 !important' }}>{action.assignedToUserName || '-'}</TableCell>
                    <TableCell sx={{ color: '#000000 !important' }}>{action.dueDate ? new Date(action.dueDate).toLocaleDateString() : '-'}</TableCell>
                    <TableCell sx={{ color: '#000000 !important', width: '100px' }}>
                      <Box
                        sx={{
                          display: 'inline-block',
                          px: 1,
                          py: 0.5,
                          bgcolor: `${statusColors.bg} !important`,
                          color: `${statusColors.text} !important`,
                          border: `1px solid ${statusColors.border} !important`,
                          borderRadius: 0,
                          fontWeight: 700,
                          fontSize: '10px',
                          whiteSpace: 'nowrap',
                          minWidth: '70px',
                          textAlign: 'center',
                          WebkitPrintColorAdjust: 'exact',
                          printColorAdjust: 'exact'
                        }}
                      >
                        {statusText}
                      </Box>
                      <Typography variant="caption" sx={{ display: 'block', fontSize: '8px', color: '#999', mt: 0.5 }}>
                        {debugInfo}
                      </Typography>
                    </TableCell>
                  </TableRow>
                )
              })
            ) : (
              <TableRow sx={{ bgcolor: '#ffffff !important' }}>
                <TableCell colSpan={4} align='center' sx={{ py: 3, color: '#666666 !important' }}>
                  {isRtl ? 'لا توجد إجراءات تصحيحية مسجلة' : 'No corrective actions recorded'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  )
}

export default ReportCorrectiveActions
