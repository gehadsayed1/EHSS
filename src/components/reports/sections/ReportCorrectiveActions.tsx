import { Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Chip } from '@mui/material'

import type { CorrectiveAction } from '@/types/incidents/capa'

interface ReportCorrectiveActionsProps {
  actions: CorrectiveAction[]
  locale?: string
}

const ReportCorrectiveActions = ({ actions, locale = 'en' }: ReportCorrectiveActionsProps) => {
  const isRtl = locale === 'ar'

  const hasData = actions && actions.length > 0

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
              <TableCell sx={{ fontWeight: 800, color: '#000000 !important', whiteSpace: 'nowrap' }}>{isRtl ? 'الحالة' : 'Status'}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody sx={{ bgcolor: '#ffffff !important' }}>
            {hasData ? (
              actions.map((action, index) => (
                <TableRow key={index} sx={{ bgcolor: '#ffffff !important' }}>
                  <TableCell sx={{ color: '#000000 !important' }}>{action.description}</TableCell>
                  <TableCell sx={{ color: '#000000 !important' }}>{action.assignedToUserName}</TableCell>
                  <TableCell sx={{ color: '#000000 !important' }}>{action.dueDate ? new Date(action.dueDate).toLocaleDateString() : '-'}</TableCell>
                  <TableCell>
                    <Chip
                      label={action.statusName}
                      size='small'
                      sx={{ 
                        bgcolor: action.statusName === 'Completed' || action.statusName === 'مكتمل' ? '#e8f5e9' : '#fff3e0',
                        color: action.statusName === 'Completed' || action.statusName === 'مكتمل' ? '#2e7d32' : '#ed6c02',
                        border: '1px solid',
                        borderColor: action.statusName === 'Completed' || action.statusName === 'مكتمل' ? '#a5d6a7' : '#ffcc80',
                        borderRadius: 0,
                        fontWeight: 600
                      }}
                    />
                  </TableCell>
                </TableRow>
              ))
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
